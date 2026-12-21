// Stime dei piatti della mensa fatte da Claude (richiesta di Giabba, 21/12/2026).
// Non c'è nessuna chiave API: un'attività pianificata di Claude legge mensa.json, stima i piatti nuovi,
// scrive le stime in un file e le applica con:  node tools/mensa.mjs --applica stime.json
// Il workflow del menu, quando rilegge il sito, tiene le stime di Claude dei piatti che non sono cambiati.
// Senza stima di Claude resta la stima con la tabella di tools/mensa-foods.mjs (sempre salvata anche in "tab").

// Cosa identifica un piatto: se uno di questi cambia, la stima di Claude va rifatta
export const signature = d => JSON.stringify([d.name, d.desc, d.portion, d.ing]);

// I piatti senza stima di Claude valida (nuovi o cambiati): quelli che l'attività pianificata deve stimare
export const needsAi = d => !d.ai || d.ai.sig !== signature(d);

// dishes: piatti appena letti (con la stima della tabella); old: mensa.json di prima.
// A ogni piatto invariato rimette i valori di Claude; la stima della tabella resta in "tab".
export function keepAi(dishes, old) {
  const prev = new Map((old?.dishes || []).filter(d => d.ai).map(d => [d.id, d]));
  for (const d of dishes) {
    const was = prev.get(d.id);
    if (!was || was.ai.sig !== signature(d)) continue;
    const tab = { kcal: d.kcal, p: d.p, c: d.c, f: d.f };
    Object.assign(d, { kcal: was.kcal, p: was.p, c: was.c, f: was.f, ok: true, ai: was.ai, tab });
  }
}

// stime: { "<id piatto>": { kcal, p, c, f, nota, ingredienti: [{ nome, g, kcal, p, c, f }] } }
export function applyAi(menu, stime, model) {
  const done = [];
  for (const d of menu.dishes) {
    const s = stime[d.id];
    if (!s) continue;
    const ok = ['kcal', 'p', 'c', 'f'].every(k => typeof s[k] === 'number' && s[k] >= 0) && s.kcal >= 50 && s.kcal <= 2500;
    if (!ok) { console.log('Stima non valida, ignorata:', d.name); continue; }
    const r = Math.round;
    const tab = d.tab || { kcal: d.kcal, p: d.p, c: d.c, f: d.f };
    Object.assign(d, { kcal: Math.round(s.kcal / 10) * 10, p: r(s.p), c: r(s.c), f: r(s.f), ok: true, tab,
      ai: { sig: signature(d), model, date: new Date().toISOString().slice(0, 10), nota: s.nota || '',
        ingredienti: (s.ingredienti || []).map(x => ({ nome: x.nome, g: r(x.g), kcal: r(x.kcal), p: r(x.p), c: r(x.c), f: r(x.f) })) } });
    done.push(`${d.name} · ${d.kcal} kcal · P ${d.p} · C ${d.c} · G ${d.f} (tabella P ${tab.p})`);
  }
  return done;
}
