// Hoja «Mi lista del mercado» (actividad de evaluación 1.3).
import { num, inp, words, esc } from './util.js';

const ROWS = [1, 2, 3, 4];
const PRIMES = [2, 3, 5, 7];

// Cada paso: título, contenido y revisión. check(v) → { ok, msg }.
const STEPS = [
  {
    t: 'Mi lista (5 cosas)',
    body: () => `<p>Escribe <b>4 cosas</b> que se compran en tu casa para <b>estar sanos</b> (comida, jabón, medicina…). La primera ya está hecha. Escribe cuántas compras, el precio de 1 y el <b>total</b> (cuántas × precio).</p>
      <div class="hj-row hj-fix"><div class="hj-n">1. Plátanos</div><div>12 × $5 = <b>$60</b></div></div>
      ${ROWS.map((r) => `<div class="hj-row"><div class="hj-n">${r + 1}. ${inp('c' + r, 't', 'Cosa (ej. jabón)')}</div><div class="hj-calc">${inp('q' + r, 's', 'cuántas')}<span>×&nbsp;$</span>${inp('p' + r, 's', 'precio')}<span>=&nbsp;$</span>${inp('t' + r, 's', 'total')}</div></div>`).join('')}
      <div class="hj-row hj-sum"><div class="hj-n"><b>Total gastado</b> (suma los 5 totales)</div><div>60 + … = $${inp('tg')}</div></div>`,
    check(v) {
      for (const r of ROWS) {
        const c = String(v['c' + r] || '').trim(), q = num(v['q' + r]), p = num(v['p' + r]), t = num(v['t' + r]);
        if (!c) return { ok: false, msg: `Renglón ${r + 1}: escribe qué cosa es.` };
        if (!(q > 0) || !(p > 0)) return { ok: false, msg: `Renglón ${r + 1} (${esc(c)}): escribe cuántas y el precio (solo números).` };
        if (t !== q * p) return { ok: false, msg: `Renglón ${r + 1} (${esc(c)}): revisa la multiplicación ${q} × ${p}.` };
      }
      const sum = 60 + ROWS.reduce((a, r) => a + num(v['t' + r]), 0);
      if (num(v.tg) !== sum) return { ok: false, msg: 'Revisa el <b>total gastado</b>: suma 60 + los 4 totales que escribiste.' };
      return { ok: true };
    },
  },
  {
    t: 'Multiplicar en partes (propiedad distributiva)',
    body: () => `<p>Partimos el 12 en <b>10 + 2</b> y multiplicamos cada parte por 5. Rellena:</p>
      <p class="hj-eq">12 × 5 = 10 × 5 + 2 × 5 = ${inp('d1')} + ${inp('d2')} = ${inp('d3')}</p>`,
    check: (v) => (num(v.d1) === 50 && num(v.d2) === 10 && num(v.d3) === 60 ? { ok: true }
      : { ok: false, msg: num(v.d1) !== 50 ? '¿Cuánto es 10 × 5?' : num(v.d2) !== 10 ? '¿Cuánto es 2 × 5?' : 'Ahora suma los dos resultados.' }),
  },
  {
    t: '¿Me alcanza? (números con signo)',
    body: () => `<p>Tengo <b>$200</b>. Copia tu <b>total gastado</b> del paso 1 y resta.</p>
      <p class="hj-eq">200 − ${inp('g')} = ${inp('r', 's', '±')}</p>
      <p>¿Me alcanzó? <select class="ti hj-sel" data-k="s"><option value="">👉 Elige…</option><option value="si">Sí me alcanzó (sobró o quedó en 0)</option><option value="no">No me alcanzó (me faltó dinero)</option></select></p>
      <p class="muted small">Si el resultado sale <b>negativo</b>, escríbelo con signo menos, así: −30. Quiere decir que te <b>faltó</b> dinero.</p>`,
    check(v) {
      const tg = num(v.tg), g = num(v.g), r = num(v.r);
      if (isNaN(tg)) return { ok: false, msg: 'Primero termina el paso 1.' };
      if (g !== tg) return { ok: false, msg: `Escribe tu total gastado del paso 1 (es ${tg}).` };
      if (r !== 200 - g) return { ok: false, msg: 200 - g < 0 ? 'Revisa la resta. Gastaste más de 200, así que el resultado lleva signo menos (−).' : 'Revisa la resta.' };
      if (v.s !== (r >= 0 ? 'si' : 'no')) return { ok: false, msg: 'Mira el signo del resultado y elige otra vez si te alcanzó.' };
      return { ok: true };
    },
  },
  {
    t: 'Repartir sin que sobre (MCD)',
    body: () => `<p>Tengo <b>12 manzanas</b> y <b>18 naranjas</b>. Quiero hacer <b>bolsitas iguales</b> sin que sobre nada.</p>
      <p>Números que dividen exacto al 12: 1, 2, 3, 4, ${inp('m1')}, 12</p>
      <p>Números que dividen exacto al 18: 1, 2, 3, ${inp('m2')}, 9, 18</p>
      <p>El número <b>más grande</b> que está en las dos listas: ${inp('mcd')}</p>
      <p>Puedo hacer ${inp('b')} bolsitas. Cada una lleva ${inp('bm')} manzanas y ${inp('bn')} naranjas.</p>`,
    check(v) {
      if (num(v.m1) !== 6 || num(v.m2) !== 6) return { ok: false, msg: 'Revisa las listas: ¿qué número falta entre 4 y 12? ¿Y entre 3 y 9?' };
      if (num(v.mcd) !== 6) return { ok: false, msg: 'Busca el número más grande que aparece en las dos listas.' };
      if (num(v.b) !== 6) return { ok: false, msg: 'Haces tantas bolsitas como el número que encontraste.' };
      if (num(v.bm) !== 2 || num(v.bn) !== 3) return { ok: false, msg: 'Divide: 12 ÷ 6 manzanas y 18 ÷ 6 naranjas.' };
      return { ok: true };
    },
  },
  {
    t: '¿Cuándo coinciden? (MCM)',
    body: () => `<p>Compro <b>jabón cada 4 días</b> y <b>fruta cada 6 días</b>.</p>
      <p>Cuenta de 4 en 4: 4, 8, ${inp('a1')}, 16, 20</p>
      <p>Cuenta de 6 en 6: 6, ${inp('a2')}, 18, 24</p>
      <p>El <b>primer número</b> que está en las dos listas: ${inp('mcm')}</p>
      <p>Compro las dos cosas el mismo día cada ${inp('dias')} días.</p>`,
    check(v) {
      if (num(v.a1) !== 12 || num(v.a2) !== 12) return { ok: false, msg: 'Revisa las cuentas: 8 + 4 = ? y 6 + 6 = ?' };
      if (num(v.mcm) !== 12 || num(v.dias) !== 12) return { ok: false, msg: 'Busca el primer número que se repite en las dos listas.' };
      return { ok: true };
    },
  },
  {
    t: 'Partir en números primos (factorización)',
    body: () => `<p>Así se hace con el 12: divide entre <b>2</b> mientras se pueda; luego entre <b>3</b>. Para cuando llegues a <b>1</b>.</p>
      <table class="hj-fac"><tr><td>12</td><td>÷ 2</td></tr><tr><td>6</td><td>÷ 2</td></tr><tr><td>3</td><td>÷ 3</td></tr><tr><td>1</td><td></td></tr></table>
      <p>12 = 2 × 2 × 3 ✔</p>
      <p><b>Ahora tú con el 18:</b></p>
      <table class="hj-fac"><tr><td>18</td><td>÷ ${inp('f1')}</td></tr><tr><td>${inp('n1')}</td><td>÷ ${inp('f2')}</td></tr><tr><td>${inp('n2')}</td><td>÷ ${inp('f3')}</td></tr><tr><td>1</td><td></td></tr></table>
      <p class="hj-eq hj-calc"><span>18&nbsp;=</span>${inp('x1')}<span>×</span>${inp('x2')}<span>×</span>${inp('x3')}</p>`,
    check(v) {
      let n = 18;
      for (const [f, k] of [['f1', 'n1'], ['f2', 'n2'], ['f3', null]]) {
        const d = num(v[f]);
        if (!PRIMES.includes(d) || n % d) return { ok: false, msg: `¿Entre qué número primo (2 o 3) se puede dividir exacto el ${n}?` };
        n /= d;
        if (k && num(v[k]) !== n) return { ok: false, msg: 'Revisa el resultado de la división.' };
      }
      if (n !== 1) return { ok: false, msg: 'Debes llegar a 1.' };
      const xs = ['x1', 'x2', 'x3'].map((k) => num(v[k])).sort((a, b) => a - b);
      if (xs.join() !== '2,3,3') return { ok: false, msg: 'Escribe abajo los 3 números entre los que dividiste.' };
      return { ok: true };
    },
  },
  {
    t: 'Mi conclusión (3 renglones)',
    body: () => `<p>Contesta con tus palabras (un renglón cada una):</p>
      <label class="hj-q">1. ¿Qué compran en tu casa para estar sanos?</label><textarea class="ti" rows="2" data-k="w1"></textarea>
      <label class="hj-q">2. Pregúntale a un abuelo o a un adulto: ¿qué usaban antes para curarse o asearse? (plantas, tés, remedios)</label><textarea class="ti" rows="2" data-k="w2"></textarea>
      <label class="hj-q">3. ¿Para qué te sirve hacer una lista de gastos?</label><textarea class="ti" rows="2" data-k="w3"></textarea>`,
    check(v) {
      const bad = ['w1', 'w2', 'w3'].findIndex((k) => words(v[k]) < 4);
      return bad < 0 ? { ok: true } : { ok: false, msg: `Escribe un poco más en la pregunta ${bad + 1} (por lo menos 4 palabras).` };
    },
  },
];

// Respuestas de ejemplo (para la prueba automática).
const demo = { c1: 'Jabón', q1: 2, p1: 15, t1: 30, c2: 'Leche', q2: 3, p2: 25, t2: 75, c3: 'Huevos', q3: 1, p3: 40, t3: 40, c4: 'Paracetamol', q4: 1, p4: 25, t4: 25, tg: 230,
  d1: 50, d2: 10, d3: 60, g: 230, r: -30, s: 'no', m1: 6, m2: 6, mcd: 6, b: 6, bm: 2, bn: 3, a1: 12, a2: 12, mcm: 12, dias: 12,
  f1: 2, n1: 9, f2: 3, n2: 3, f3: 3, x1: 2, x2: 3, x3: 3,
  w1: 'Compramos fruta, leche y jabón', w2: 'Mi abuela usaba té de manzanilla', w3: 'Para saber si me alcanza el dinero' };


function resumen(v) {
  const L = ['📝 Hoja «Mi lista del mercado» (hecha en la plataforma)', '', 'PASO 1. Mi lista', '- Plátanos: 12 × $5 = $60'];
  ROWS.forEach((r) => L.push(`- ${String(v['c' + r]).trim()}: ${v['q' + r]} × $${v['p' + r]} = $${v['t' + r]}`));
  L.push(`Total gastado: $${v.tg}`, '', 'PASO 2. 12 × 5 = 10 × 5 + 2 × 5 = 50 + 10 = 60', '',
    `PASO 3. 200 − ${v.g} = ${v.r} → ${v.s === 'si' ? 'Sí me alcanzó' : 'No me alcanzó (me faltó dinero)'}`, '',
    'PASO 4. MCD(12, 18) = 6 → 6 bolsitas, cada una con 2 manzanas y 3 naranjas', '',
    'PASO 5. MCM(4, 6) = 12 → las dos compras coinciden cada 12 días', '',
    `PASO 6. 18 ÷ ${v.f1} = ${v.n1}, ${v.n1} ÷ ${v.f2} = ${v.n2}, ${v.n2} ÷ ${v.f3} = 1 → 18 = ${v.x1} × ${v.x2} × ${v.x3}`, '',
    'PASO 7. Mi conclusión', `1) ${String(v.w1).trim()}`, `2) ${String(v.w2).trim()}`, `3) ${String(v.w3).trim()}`, '',
    '✅ La plataforma revisó los 7 pasos y están correctos.');
  return L.join('\n');
}

export default { unit: '1.3', nombre: 'Mi lista del mercado', steps: STEPS, pts: [12, 6, 9, 9, 9, 9, 6], demo, resumen };
