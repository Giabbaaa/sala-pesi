// Tabella degli alimenti e stima di calorie e macro di un piatto dagli ingredienti (grammi crudi).
// Usata da tools/mensa.mjs; valori per 100 g dalle tabelle CREA (alimenti italiani) dove ci sono.
// Valori per 100 g di alimento crudo: [nome, kcal, proteine, carboidrati, grassi]. Dove possibile tabelle CREA
// (16/12: mazzancolle, riso e uova riallineati al CREA; prima i gamberi erano a 18 g di proteine invece di 13,6).
export const FOODS = [
  ['salmone affumicato', 147, 25, 0, 5], ['tonno affumicato', 120, 25, 0, 2], ['pesce spada', 120, 19, 0, 4],
  ['salmone', 180, 20, 0, 11], ['tonno', 130, 25, 0, 3], ['merluzzo', 80, 18, 0, 0.7], ['baccala', 95, 21, 0, 0.7],
  ['branzino', 120, 20, 0, 4], ['orata', 120, 20, 0, 4], ['spigola', 120, 20, 0, 4], ['mazzancolle', 71, 13.6, 2.9, 0.6],
  ['gamber', 71, 13.6, 2.9, 0.6], ['cozze', 85, 12, 3, 2], ['vongole', 75, 13, 3, 1], ['polpo', 60, 11, 1, 1],
  ['calamar', 70, 13, 1, 1.5], ['seppi', 70, 14, 1, 1], ['acciughe', 130, 20, 0, 5], ['alici', 130, 20, 0, 5],
  ['petto di pollo', 110, 23, 0, 1.5], ['sovracosc', 160, 18, 0, 9], ['pollo', 120, 22, 0, 3], ['tacchino', 107, 24, 0, 1],
  ['bresaola', 150, 32, 0, 2], ['prosciutto cotto', 140, 20, 1, 6], ['prosciutto crudo', 270, 26, 0, 18], ['prosciutto', 220, 24, 0, 13],
  ['speck', 300, 28, 0, 20], ['nduja', 500, 12, 1, 49], ['salame', 400, 25, 1, 33], ['salsiccia', 300, 15, 0, 26],
  ['pancetta', 450, 13, 0, 45], ['guanciale', 650, 9, 0, 69], ['guancialino', 190, 17, 0, 13], ['guancia', 190, 17, 0, 13], ['mortadella', 310, 15, 1, 28],
  ['ragu', 150, 10, 4, 10], ['carne mista', 200, 19, 0, 13], ['macinato', 200, 19, 0, 13], ['hamburger di', 200, 19, 0, 13], ['polpett', 220, 15, 8, 14], ['polpette vegetarian', 200, 8, 18, 11], ['burger vegetal', 180, 6, 20, 8],
  ['roast beef', 130, 23, 0.5, 4], ['roastbeef', 130, 23, 0.5, 4], ['manzo', 160, 21, 0, 8], ['vitello', 110, 21, 0, 3], ['bovino', 160, 21, 0, 8], ['maiale', 150, 21, 0, 7], ['lonza', 150, 21, 0, 7],
  ['agnello', 200, 19, 0, 14], ['tofu', 120, 13, 2, 7], ['seitan', 120, 25, 4, 2], ['tempeh', 190, 19, 9, 11],
  ['uov', 128, 12.4, 0.5, 8.7], ['frittat', 128, 12.4, 0.5, 8.7], ['albume', 50, 11, 0.7, 0.2],
  ['parmigiano', 390, 33, 0, 28], ['grana', 390, 33, 0, 28], ['pecorino', 390, 26, 0, 32], ['mozzarella di bufala', 288, 16.7, 0.4, 24.4], ['mozzarella', 250, 18, 2, 19],
  ['burrata', 300, 15, 2, 25], ['stracciatella', 280, 12, 3, 25], ['ricotta', 150, 9, 4, 11], ['feta', 260, 14, 4, 21],
  ['asiago', 370, 30, 0, 28], ['scamorza', 330, 25, 1, 25], ['provola', 330, 25, 1, 25], ['gorgonzola', 330, 19, 0, 28], ['robiola', 280, 13, 3, 24],
  ['philadelphia', 250, 6, 4, 23], ['formaggio spalmabile', 250, 6, 4, 23], ['alpigiana', 250, 6, 4, 23], ['formaggio', 300, 20, 2, 24], ['yogurt greco', 100, 9, 4, 5],
  ['yogurt', 65, 4, 5, 3], ['latte', 64, 3.3, 5, 3.6], ['panna', 340, 2, 3, 35], ['besciamella', 130, 4, 10, 8], ['burro', 750, 1, 0, 83],
  ['lenticch', 116, 9, 20, 0.4], ['ceci', 120, 7, 20, 2], ['fagiolini', 31, 2, 7, 0.2], ['fagioli', 100, 7, 17, 0.5],
  ['piselli', 80, 5, 14, 0.4], ['edamame', 120, 11, 9, 5], ['hummus', 170, 8, 14, 10],
  ['pasta sfoglia', 280, 11, 50, 3], ['sfoglia', 280, 11, 50, 3], ['lasagn', 280, 11, 50, 3], ['tagliatelle', 280, 11, 50, 3],
  ['tortelli', 250, 10, 35, 8], ['tortellini', 300, 12, 40, 10], ['ravioli', 250, 10, 35, 8], ['cappelletti', 300, 12, 40, 10],
  ['gnocchi', 150, 3, 33, 0.3], ['noodles', 150, 5, 30, 1], ['maltagliati', 370, 13, 70, 4], ['riso venere', 350, 8, 76, 2.5], ['riso', 332, 6.7, 80, 0.4], ['quinoa', 370, 14, 64, 6],
  ['farro', 340, 15, 67, 2.5], ['orzo', 350, 10, 73, 1.5], ['cous cous', 360, 12, 73, 1], ['couscous', 360, 12, 73, 1],
  ['bulgur', 340, 12, 69, 1.5], ['avena', 380, 13, 60, 7], ['pasta', 355, 12, 72, 1.5], ['caserecce', 355, 12, 72, 1.5],
  ['spaghetti', 355, 12, 72, 1.5], ['penne', 355, 12, 72, 1.5], ['fusilli', 355, 12, 72, 1.5], ['rigatoni', 355, 12, 72, 1.5],
  ['paccheri', 355, 12, 72, 1.5], ['orecchiette', 355, 12, 72, 1.5], ['trofie', 355, 12, 72, 1.5], ['maccheroni', 355, 12, 72, 1.5],
  ['linguine', 355, 12, 72, 1.5], ['mezze maniche', 355, 12, 72, 1.5], ['farina', 340, 11, 73, 1],
  ['panino al latte', 330, 9, 55, 8], ['crostini', 400, 11, 70, 8], ['grissini', 410, 12, 68, 10], ['piadina', 330, 8, 50, 10],
  ['focaccia', 300, 7, 45, 10], ['schiacciata', 300, 7, 45, 10], ['pan grattato', 350, 12, 70, 3], ['pangrattato', 350, 12, 70, 3], ['treccia', 330, 9, 55, 8],
  ['panino', 290, 9, 55, 4], ['pane', 270, 9, 55, 1.5], ['tortilla', 310, 8, 50, 8],
  ['gratin', 130, 4, 12, 8], ['patate dolci', 86, 1.6, 20, 0.1], ['patat', 77, 2, 17, 0.1], ['mais', 86, 3, 19, 1.2], ['polenta', 80, 1.8, 17, 0.5],
  ['zucca', 26, 1, 6, 0.1], ['spinac', 23, 3, 1, 0.4], ['zucchin', 17, 1.2, 3, 0.3], ['carot', 41, 1, 9, 0.2],
  ['cipoll', 40, 1, 9, 0.1], ['scalogno', 72, 2.5, 17, 0.1], ['pomodori secchi', 213, 5, 23, 14], ['pomodor', 18, 1, 4, 0.2],
  ['passata', 30, 1.5, 5, 0.2], ['cavol', 25, 1.3, 6, 0.1], ['verza', 25, 2, 5, 0.1], ['funghi', 22, 3, 3, 0.3], ['champignon', 22, 3, 3, 0.3],
  ['melanzan', 25, 1, 6, 0.2], ['peperon', 30, 1, 6, 0.3], ['broccol', 34, 3, 7, 0.4], ['asparag', 20, 2, 4, 0.1],
  ['valeriana', 20, 2, 3, 0.4], ['rucola', 25, 2.6, 3.6, 0.7], ['insalat', 15, 1.4, 3, 0.2], ['misticanza', 15, 1.4, 3, 0.2], ['lattuga', 15, 1.4, 3, 0.2],
  ['finocchi', 31, 1.2, 7, 0.2], ['sedano', 16, 0.7, 3, 0.2], ['porri', 61, 1.5, 14, 0.3], ['radicchio', 23, 1.4, 4.5, 0.3],
  ['barbabietol', 43, 1.6, 10, 0.2], ['cetriol', 15, 0.7, 3.6, 0.1], ['avocado', 160, 2, 9, 15], ['olive', 145, 1, 4, 15],
  ['guacamole', 160, 2, 9, 15], ['limone', 29, 1, 9, 0.3], ['arancia', 47, 0.9, 12, 0.1], ['mela', 52, 0.3, 14, 0.2],
  ['noci', 650, 15, 14, 65], ['mandorl', 580, 21, 22, 50], ['pinoli', 670, 14, 13, 68], ['sesamo', 570, 18, 23, 50],
  ['anacardi', 550, 18, 30, 44], ['pistacchi', 560, 20, 28, 45], ['nocciol', 630, 15, 17, 61], ['semi', 550, 20, 20, 45],
  ['pesto', 450, 5, 6, 45], ['maionese', 700, 1, 1, 75], ['salsa delicata', 400, 2, 5, 42], ['senape', 66, 4, 6, 3], ['emmental', 380, 28, 0, 30], ['salsa di soia', 60, 8, 6, 0], ['salsa yogurt', 80, 4, 5, 5],
  ['olio', 900, 0, 0, 100], ['zucchero', 400, 0, 100, 0], ['miele', 300, 0, 80, 0], ['uvetta', 300, 3, 79, 0.5],
  ['brodo', 5, 0.5, 0.5, 0.1], ['acqua', 0, 0, 0, 0], ['aceto', 20, 0, 1, 0], ['curry', 0, 0, 0, 0], ['sale', 0, 0, 0, 0], ['zafferano', 0, 0, 0, 0], ['spezie', 0, 0, 0, 0],
];
const FALLBACK = [50, 2, 7, 1.5];   // ingrediente sconosciuto: una via di mezzo tra verdura e condimento

const norm = s => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^a-z ]/g, ' ').replace(/\s+/g, ' ').trim();
// Alimenti riconosciuti in un ingrediente, in ordine di posizione: a parità di posizione vince il nome più lungo
// ("panino al latte" batte "latte"). "Spinaci con burro e parmigiano": spinaci 85%, il resto si divide il 15%.
export function parts(name) {
  const n = norm(name);
  const hits = FOODS.map(f => ({ f, at: n.indexOf(f[0]) })).filter(h => h.at >= 0).sort((a, b) => a.at - b.at || b.f[0].length - a.f[0].length);
  const out = [];
  for (const h of hits) if (!out.some(o => h.at < o.at + o.f[0].length && o.at < h.at + h.f[0].length)) out.push(h);
  if (!out.length) return [];
  // tre o più alimenti senza "con": è la composizione del piatto precedente finita nel nome ("Carote Sedano ... Riso basmati"),
  // l'ingrediente vero è l'ultimo nominato
  if (out.length >= 3 && !/ con /.test(' ' + n + ' ')) return [{ v: out.reduce((a, b) => n.lastIndexOf(b.f[0]) > n.lastIndexOf(a.f[0]) ? b : a).f, w: 1 }];
  if (out.length === 1 || !/ con /.test(' ' + n + ' ')) return [{ v: out[0].f, w: 1 }];
  return out.map((h, i) => ({ v: h.f, w: i ? 0.15 / (out.length - 1) : 0.85 }));
}


// L'olio per cuocere non è quasi mai tra i grammi: se la descrizione lo nomina o dice saltato/in padella/fritto, un cucchiaio (10 g).
const OIL = /\bolio\b|saltat|padella|fritt|rosolat/i;
export function estimate(ing, desc = '') {
  let k = 0, p = 0, c = 0, f = 0; const unknown = [];
  const oil = ing.length && OIL.test(desc) && !ing.some(x => /olio/i.test(x.name));
  for (const x of oil ? [...ing, { name: 'olio', g: 10 }] : ing) {
    let ps = parts(x.name);
    if (!ps.length) { unknown.push(x.name); ps = [{ v: [null, ...FALLBACK], w: 1 }]; }
    for (const { v, w } of ps) { const g = x.g * w / 100; k += v[1] * g; p += v[2] * g; c += v[3] * g; f += v[4] * g; }
  }
  const r = n => Math.round(n);
  // Se un quarto o più del peso è fatto di ingredienti che la tabella non conosce, la stima sarebbe inventata
  // (21/12: roast beef sconosciuto, il piatto risultava con 6 g di proteine): meglio "valori non disponibili".
  const tot = ing.reduce((s, x) => s + x.g, 0), unk = ing.filter(x => unknown.includes(x.name)).reduce((s, x) => s + x.g, 0);
  if (tot && unk / tot >= 0.25) return { kcal: 0, p: 0, c: 0, f: 0, unknown, ok: false };
  return { kcal: Math.round(k / 10) * 10, p: r(p), c: r(c), f: r(f), unknown, ok: ing.length > 0, ...(oil ? { oil: 10 } : {}) };
}

