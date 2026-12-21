// Menu della mensa (Nutreetion Lab): legge i piatti della settimana, stima calorie e macro dagli ingredienti
// (il sito dà i grammi crudi ma nessun valore nutrizionale) e scrive mensa.json, che l'app scarica.
// Gira su GitHub Actions dal sabato al lunedì (.github/workflows/mensa.yml); a mano: node tools/mensa.mjs.
// La tabella degli alimenti e la stima stanno in tools/mensa-foods.mjs.
import { writeFileSync, readFileSync, existsSync } from 'node:fs';
import { estimate } from './mensa-foods.mjs';
import { keepAi, applyAi, needsAi } from './mensa-ai.mjs';

const BASE = 'https://www.nutreetionlab.com';
const MENU = BASE + '/it/piatti/ca-326';
const HEAD = { 'user-agent': 'Mozilla/5.0 (compatible; sala-pesi menu reader)', 'accept-language': 'it-IT,it' };

const decode = s => s.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&#x([0-9a-f]+);/gi, (_, n) => String.fromCharCode(parseInt(n, 16)))
  .replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&euro;/g, '€').replace(/&([a-z])grave;/gi, '$1')
  .replace(/&([a-z])acute;/gi, '$1').replace(/&[a-z]+;/gi, ' ');
async function get(url) {
  for (let i = 0; i < 3; i++) {
    try { const r = await fetch(url, { headers: HEAD }); if (r.ok) return await r.text(); } catch {}
    await new Promise(r => setTimeout(r, 2000 * (i + 1)));
  }
  throw new Error('non raggiungibile: ' + url);
}

function parseDish(html) {
  const m = html.match(/<meta name="description" content="([^"]*)"/);
  const text = decode(m ? m[1] : '').replace(/\s+/g, ' ').trim();
  const desc = (text.split(/INGREDIENTI|Porzione\s*:/i)[0] || '').replace(/^DESCRIZIONE\s*:\s*/i, '').trim();
  // due formati: "INGREDIENTI (GRAMMATURA ALIMENTI CRUDI) : Zucca 288 g; ..." oppure "Porzione : grammatura alimenti crudi Riso 70 g Tonno 40 g"
  const ingPart = (text.split(/INGREDIENTI[^:]*:|GRAMMATURA ALIMENTI CRUDI\)?\s*:?/i)[1] || '').split(/Porzione da|ALLERGENI|DICHIARAZIONE|\d+\s*kcal/i)[0];
  const portion = +(text.match(/Porzione da\s*([\d.,]+)\s*g/i)?.[1] || '0').replace(',', '.');
  const ing = [];
  for (const mm of ingPart.matchAll(/((?:[^;\d]|\d(?![\d.,]*\s*g\b))+?)\s+(\d+(?:[.,]\d+)?)\s*g\b/gi)) {
    const name = mm[1].replace(/^[\s.:;,]+|[\s.:;,]+$/g, '').trim();
    if (name && !/^q\.?b/i.test(name)) ing.push({ name, g: +mm[2].replace(',', '.') });
  }
  // a volte il sito dà le calorie della porzione ("460 kcal 1942 kj"): più affidabili della stima
  const kcal = +(text.match(/(\d{2,4})\s*kcal\s*\d+\s*kj/i)?.[1] || 0);
  // La tabella degli ingredienti nella pagina vale più della descrizione nei meta, che può essere di una ricetta vecchia
  // (16/12: riso cantonese con 120 g di mazzancolle nei meta, 70 g nella tabella che Giabba vede)
  const page = readTable(html);
  if (page.ing.length) return { desc, portion: page.portion || portion, ing: page.ing, kcal, from: 'tabella' };
  return { desc, portion, ing, kcal, from: 'descrizione' };
}

// Righe della tabella "INGREDIENTI (GRAMMATURA ALIMENTI CRUDI)": nome e grammi per riga. Le righe senza grammi
// (es. "UOVA" sotto "FRITTATA : 60 g") sono il dettaglio della riga sopra e non contano.
function readTable(html) {
  const body = html.slice(html.search(/<body/i) + 1);
  const at = body.search(/GRAMMATURA ALIMENTI CRUDI/i), ing = [];
  if (at < 0) return { ing };
  const start = body.lastIndexOf('<table', at);
  const end = body.indexOf('</table>', at);
  if (start < 0 || end < 0) return { ing };
  for (const [row] of body.slice(start, end).matchAll(/<tr[\s\S]*?<\/tr>/gi)) {
    const t = decode(row.replace(/<[^>]+>/g, ' ')).replace(/\s+/g, ' ').trim();
    const mm = t.match(/^(.+?)\s+(\d+(?:[.,]\d+)?)\s*g\b/i);
    if (!mm) continue;
    const name = mm[1].replace(/^[\s.:;,]+|[\s.:;,]+$/g, '').trim();
    if (name && !/GRAMMATURA/i.test(name)) ing.push({ name, g: +mm[2].replace(',', '.') });
  }
  const portion = +(decode(body.slice(end, end + 3000).replace(/<[^>]+>/g, ' ')).match(/Porzione da\s*([\d.,]+)\s*g/i)?.[1] || '0').replace(',', '.');
  return { ing, portion };
}

// node tools/mensa.mjs --da-stimare: elenca (JSON) i piatti senza stima di Claude
// node tools/mensa.mjs --applica stime.json [modello]: mette in mensa.json le stime di Claude
if (process.argv.includes('--da-stimare') || process.argv.includes('--applica')) {
  const file = new URL('../mensa.json', import.meta.url), m = JSON.parse(readFileSync(file, 'utf8'));
  if (process.argv.includes('--da-stimare')) {
    console.log(JSON.stringify({ week: m.week, dishes: m.dishes.filter(needsAi).map(({ id, name, desc, portion, ing, kcal, p, c, f }) => ({ id, name, desc, portion, ing, tabella: { kcal, p, c, f } })) }, null, 1));
  } else {
    const i = process.argv.indexOf('--applica'), stime = JSON.parse(readFileSync(process.argv[i + 1], 'utf8'));
    const done = applyAi(m, stime, process.argv[i + 2] || 'claude');
    writeFileSync(file, JSON.stringify(m, null, 1) + '\n');
    console.log(done.length ? done.join('\n') : 'Nessuna stima applicata');
  }
  process.exit(0);
}
// node tools/mensa.mjs --ricalcola: rifà le stime dei piatti già letti (dopo una correzione della tabella), senza leggere il sito
if (process.argv.includes('--ricalcola')) {
  const file = new URL('../mensa.json', import.meta.url), m = JSON.parse(readFileSync(file, 'utf8'));
  m.dishes = m.dishes.map(d => {
    const { oil, kcalSite, ...rest } = d, e = estimate(d.ing, d.desc);
    if (kcalSite) { e.kcal = d.kcal; e.kcalSite = true; }
    // stima di Claude: resta quella, si aggiorna solo la stima della tabella accanto
    if (d.ai) { const { kcal, p, c, f, unknown, oil: o } = e; return { ...d, unknown, tab: { kcal, p, c, f } }; }
    const { ing, ...dish } = { ...rest, ...e };
    return { ...dish, ing };
  });
  writeFileSync(file, JSON.stringify(m, null, 1) + '\n');
  for (const d of m.dishes) console.log(`${d.name} · ${d.kcal} kcal · P ${d.p} · C ${d.c} · G ${d.f}${d.oil ? ' · +olio' : ''}${d.unknown.length ? ' · sconosciuti: ' + d.unknown.join(', ') : ''}`);
  process.exit(0);
}
const menu = await get(MENU);
const cards = [...menu.matchAll(/<h3[^>]*><a href='([^']*pr-(\d+))'>([^<]*)<\/a><\/h3>\s*<div class="defTxt thumbPrezzo">([^<]*)</g)];
// settimana senza menu (il sito lo dice: "Non sono presenti prodotti"): niente da aggiornare, non è un errore
if (!cards.length && /Non sono presenti prodotti/i.test(menu)) { console.log('Questa settimana il sito non ha piatti: mensa.json resta com’è'); process.exit(0); }
if (!cards.length) {
  // per capire cosa è cambiato: i titoli e i link ai piatti che la pagina contiene
  console.log('lunghezza pagina', menu.length);
  console.log([...menu.matchAll(/<h[1-4][^>]*>[\s\S]{0,200}?<\/h[1-4]>/g)].slice(0, 12).map(m => m[0].replace(/\s+/g, ' ')).join('\n'));
  console.log([...new Set([...menu.matchAll(/href=["']([^"']*pr-\d+[^"']*)["']/g)].map(m => m[1]))].slice(0, 5).join('\n'));
  throw new Error('menu senza piatti: forse il sito è cambiato');
}
const dishes = [];
for (const [, href, id, name, price] of cards) {
  const d = parseDish(await get(BASE + href));
  const e = estimate(d.ing, d.desc);
  if (d.kcal) { e.kcal = d.kcal; e.kcalSite = true; }
  dishes.push({ id: +id, name: decode(name).trim(), price: decode(price).trim(), url: BASE + href, desc: d.desc, portion: d.portion, ...e, ing: d.ing });
  console.log(decode(name).trim(), '· ingredienti dalla', d.from, '·', d.ing.map(x => x.name + ' ' + x.g).join(', '));
}
const out = { source: MENU, dishes };
const file = new URL('../mensa.json', import.meta.url);
const old = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : null;
keepAi(dishes, old);   // i piatti invariati tengono la stima di Claude (vedi tools/mensa-ai.mjs)
// confronto che non dipende dall'ordine delle chiavi (le stime di Claude si aggiungono in ordine diverso)
const canon = v => Array.isArray(v) ? v.map(canon) : v && typeof v === 'object' ? Object.fromEntries(Object.keys(v).sort().map(k => [k, canon(v[k])])) : v;
const same = old && JSON.stringify(canon(old.dishes)) === JSON.stringify(canon(dishes));
out.updated = same ? old.updated : new Date().toISOString();
out.checked = new Date().toISOString();   // l'app mostra il menu solo se letto da poco
// La settimana del menu (il suo lunedì, ora italiana). Il sito cambia menu già il sabato:
// un menu nuovo letto sabato o domenica vale per la settimana che inizia lunedì.
const romeDay = d => new Date(d).toLocaleDateString('sv-SE', { timeZone: 'Europe/Rome' });
const plusDays = (k, n) => { const d = new Date(k + 'T12:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const weekFor = d => { const k = romeDay(d), w = new Date(k + 'T12:00:00Z').getUTCDay(); return w === 6 || w === 0 ? plusDays(k, w === 6 ? 2 : 1) : plusDays(k, 1 - w); };
const thisWeek = weekFor(Date.now()), weekend = [0, 6].includes(new Date(romeDay(Date.now()) + 'T12:00:00Z').getUTCDay());
out.week = !same ? thisWeek : weekend ? (old.week || weekFor(old.updated)) : thisWeek;
writeFileSync(file, JSON.stringify(out, null, 1) + '\n');
console.log(same ? 'Menu invariato' : 'Menu aggiornato');
for (const d of dishes) console.log(`${d.name} · ${d.kcal} kcal · P ${d.p} · C ${d.c} · G ${d.f}${d.unknown.length ? ' · sconosciuti: ' + d.unknown.join(', ') : ''}`);
