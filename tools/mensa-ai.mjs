// Stima di calorie e macro dei piatti della mensa con Claude (richiesta di Giabba, 21/12/2026).
// Serve la chiave ANTHROPIC_API_KEY (secret del repository su GitHub). Senza chiave, o se una
// richiesta non va, resta la stima con la tabella di tools/mensa-foods.mjs.
// Ogni piatto si analizza una volta sola: se nome, descrizione e grammi non cambiano si riusa il risultato.

const MODEL = 'claude-opus-5-5';

const SCHEMA = {
  type: 'object',
  properties: {
    ingredienti: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          nome: { type: 'string' },
          g: { type: 'number' },
          kcal: { type: 'number' }, p: { type: 'number' }, c: { type: 'number' }, f: { type: 'number' },
        },
        required: ['nome', 'g', 'kcal', 'p', 'c', 'f'],
        additionalProperties: false,
      },
    },
    kcal: { type: 'number' }, p: { type: 'number' }, c: { type: 'number' }, f: { type: 'number' },
    nota: { type: 'string' },
  },
  required: ['ingredienti', 'kcal', 'p', 'c', 'f', 'nota'],
  additionalProperties: false,
};

const SYSTEM = `Sei un nutrizionista. Stimi calorie e macronutrienti di piatti pronti di una mensa aziendale italiana (Nutreetion Lab),
partendo dagli ingredienti che il sito pubblica con la "grammatura alimenti crudi" della porzione.
- Usa le tabelle CREA (alimenti italiani) e, se un alimento non c'è, i valori tipici delle etichette italiane.
- I grammi sono di alimento crudo: usa i valori del crudo. Se un grammo è chiaramente di un prodotto già cotto o pronto
  (es. polenta, gnocchi, salse, affettati come il roast beef, burger vegetali) usa i valori di quel prodotto così com'è.
  Se i grammi crudi non sono coerenti con il peso della porzione, segnalalo nella nota e scegli l'ipotesi più plausibile.
- Aggiungi gli ingredienti che la descrizione nomina ma che non hanno grammi (olio di cottura, salse "q.b.", panna...)
  con una quantità realistica per una porzione di mensa, e dillo nella nota.
- Una riga in "ingredienti" per ogni ingrediente considerato, con i valori di quella quantità. I totali sono la somma.
- Valori in kcal e grammi, arrotondati all'intero. La nota è in italiano, una o due frasi, per un utente non esperto.`;

export const signature = d => JSON.stringify([d.name, d.desc, d.portion, d.ing]);

async function askClaude(client, d) {
  const ing = d.ing.map(x => `- ${x.name}: ${x.g} g`).join('\n');
  const msg = await client.beta.messages.create({
    model: MODEL,
    max_tokens: 16000,
    betas: ['server-side-fallback-2026-07-01'],
    fallbacks: 'default',
    output_config: { effort: 'high', format: { type: 'json_schema', schema: SCHEMA } },
    system: SYSTEM,
    messages: [{ role: 'user', content: `Piatto: ${d.name}\nDescrizione: ${d.desc || '-'}\nPorzione: ${d.portion ? d.portion + ' g' : 'non indicata'}\nIngredienti (grammi crudi):\n${ing || '- non indicati'}` }],
  });
  if (msg.stop_reason !== 'end_turn') throw new Error('risposta interrotta: ' + msg.stop_reason);
  const text = msg.content.filter(b => b.type === 'text').map(b => b.text).join('');
  const r = JSON.parse(text);
  const num = v => typeof v === 'number' && isFinite(v) && v >= 0;
  if (!['kcal', 'p', 'c', 'f'].every(k => num(r[k])) || r.kcal < 50 || r.kcal > 2500) throw new Error('valori non plausibili');
  return { r, model: msg.model, usage: msg.usage };
}

// dishes: i piatti appena letti (con la stima della tabella); old: mensa.json di prima (o null).
// Cambia i piatti sul posto: kcal/p/c/f da Claude, la stima della tabella resta in "tab".
export async function aiEstimates(dishes, old) {
  if (!process.env.ANTHROPIC_API_KEY) { console.log('Nessuna chiave ANTHROPIC_API_KEY: stime con la tabella'); return; }
  const { default: Anthropic } = await import('@anthropic-ai/sdk');
  const client = new Anthropic();
  const prev = new Map((old?.dishes || []).filter(d => d.ai).map(d => [d.id, d]));
  for (const d of dishes) {
    if (!d.ing.length && !d.desc) continue;
    const tab = { kcal: d.kcal, p: d.p, c: d.c, f: d.f };
    const sig = signature(d), was = prev.get(d.id);
    if (was && was.ai.sig === sig) { Object.assign(d, { kcal: was.kcal, p: was.p, c: was.c, f: was.f, ok: true, ai: was.ai, tab }); continue; }
    try {
      const { r, model, usage } = await askClaude(client, d);
      const round = n => Math.round(n);
      Object.assign(d, { kcal: Math.round(r.kcal / 10) * 10, p: round(r.p), c: round(r.c), f: round(r.f), ok: true, tab,
        ai: { sig, model, nota: r.nota, ingredienti: r.ingredienti.map(x => ({ ...x, kcal: round(x.kcal), p: round(x.p), c: round(x.c), f: round(x.f) })) } });
      console.log(`Claude · ${d.name} · ${d.kcal} kcal · P ${d.p} (tabella ${tab.p}) · token ${usage.input_tokens}+${usage.output_tokens} · ${r.nota}`);
    } catch (e) {
      console.log(`Claude non disponibile per ${d.name}: ${e.message}. Resta la stima della tabella.`);
    }
  }
}
