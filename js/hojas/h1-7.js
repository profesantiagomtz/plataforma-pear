// Hoja «La kermés: compras con presupuesto» (actividad de evaluación 1.7: cálculos combinados).
import { num, near, inp, sel, conclusion, fmt } from './util.js';

const PRES = 1500; // presupuesto de la kermés
const cuentas = (v) => { const p = num(v.p); const r = p * 2 * 15, t = p * 25, s = r + t; return { p, r, t, s, d: Math.round(s * 0.9 * 100) / 100 }; };

const STEPS = [
  {
    t: '¿Qué se hace primero?',
    body: () => `<p>Recuerda el orden: <b>1)</b> paréntesis, <b>2)</b> potencias y raíces, <b>3)</b> × y ÷, <b>4)</b> + y −.</p>
      <p class="hj-eq">8 + 4 × 3 → primero 4 × 3 = ${inp('o1')} → luego 8 + eso = ${inp('o2')}</p>
      <p class="hj-eq">(8 + 4) × 3 → primero el paréntesis 8 + 4 = ${inp('o3')} → luego × 3 = ${inp('o4')}</p>`,
    check(v) {
      if (num(v.o1) !== 12) return { ok: false, msg: '4 × 3 = ?' };
      if (num(v.o2) !== 20) return { ok: false, msg: 'Ahora suma: 8 + 12.' };
      if (num(v.o3) !== 12) return { ok: false, msg: 'Lo del paréntesis va primero: 8 + 4.' };
      if (num(v.o4) !== 36) return { ok: false, msg: 'Ahora 12 × 3.' };
      return { ok: true };
    },
  },
  {
    t: 'De adentro hacia afuera',
    body: () => `<p>Resuelve <b>3 × {2 + [12 − (5 − 1)] ÷ 4}</b> empezando por lo de más adentro:</p>
      <p class="hj-eq">( 5 − 1 ) = ${inp('g1')}</p>
      <p class="hj-eq">[ 12 − ese número ] = ${inp('g2')}</p>
      <p class="hj-eq">Dentro de las llaves va primero la división: ese número ÷ 4 = ${inp('g3')}</p>
      <p class="hj-eq">{ 2 + eso } = ${inp('g4')} → 3 × eso = ${inp('g5')}</p>`,
    check(v) {
      if (num(v.g1) !== 4) return { ok: false, msg: '5 − 1 = ?' };
      if (num(v.g2) !== 8) return { ok: false, msg: '12 − 4 = ?' };
      if (num(v.g3) !== 2) return { ok: false, msg: '8 ÷ 4 = ?' };
      if (num(v.g4) !== 4) return { ok: false, msg: '2 + 2 = ?' };
      if (num(v.g5) !== 12) return { ok: false, msg: '3 × 4 = ?' };
      return { ok: true };
    },
  },
  {
    t: 'Con negativos, potencias y raíces',
    body: () => `<p>Resuelve <b>(−3)<sup>2</sup> − 2 × (−4) + √16</b>. Primero las potencias y raíces:</p>
      <p class="hj-eq">(−3)<sup>2</sup> = (−3) × (−3) = ${inp('n1', 's', '±')} &nbsp;&nbsp; √16 = ${inp('n2')}</p>
      <p class="hj-eq">Luego la multiplicación: 2 × (−4) = ${inp('n3', 's', '±')}</p>
      <p class="hj-eq">Junta todo: 9 − (−8) + 4 = 9 + 8 + 4 = ${inp('n4')}</p>
      <p class="muted small">Ojo: un menos delante de un negativo se vuelve <b>más</b>.</p>`,
    check(v) {
      if (num(v.n1) !== 9) return { ok: false, msg: 'Menos por menos da más: 3 × 3 = ?' };
      if (num(v.n2) !== 4) return { ok: false, msg: '¿Qué número por sí mismo da 16?' };
      if (num(v.n3) !== -8) return { ok: false, msg: 'Más por menos da menos: 2 × 4 = 8, con signo menos.' };
      if (num(v.n4) !== 21) return { ok: false, msg: 'Suma 9 + 8 + 4.' };
      return { ok: true };
    },
  },
  {
    t: 'Mi kermés: la lista de compras',
    body: () => `<p>Organizas una <b>kermés</b> 🎪. Tú eliges cuántas personas van (de <b>20 a 40</b>). Cada persona toma <b>2 refrescos de $15</b> y <b>1 torta de $25</b>.</p>
      <p>Van ${inp('p', 's', '20 a 40')} personas.</p>
      <p class="hj-eq">Refrescos: personas × 2 × 15 = $${inp('r')}</p>
      <p class="hj-eq">Tortas: personas × 25 = $${inp('t')}</p>
      <p class="hj-eq">Total: refrescos + tortas = $${inp('s')}</p>`,
    check(v) {
      const c = cuentas(v);
      if (!(Number.isInteger(c.p) && c.p >= 20 && c.p <= 40)) return { ok: false, msg: 'Elige cuántas personas van: un número entero del 20 al 40.' };
      if (num(v.r) !== c.r) return { ok: false, msg: `Refrescos: ${c.p} × 2 = ${c.p * 2}, y luego × 15.` };
      if (num(v.t) !== c.t) return { ok: false, msg: `Tortas: ${c.p} × 25.` };
      if (num(v.s) !== c.s) return { ok: false, msg: 'Suma lo de los refrescos y lo de las tortas.' };
      return { ok: true };
    },
  },
  {
    t: 'Descuento por mayoreo',
    body: () => `<p>Como compras mucho, te hacen <b>10 % de descuento</b>. Con 10 % de descuento <b>pagas el 90 %</b>, o sea: total × 0.9.</p>
      <p class="hj-eq">Copia tu total del paso 4: $${inp('s2')} × 0.9 = $${inp('d')}</p>`,
    check(v) {
      const c = cuentas(v);
      if (isNaN(num(v.s))) return { ok: false, msg: 'Primero termina el paso 4.' };
      if (num(v.s2) !== c.s) return { ok: false, msg: `Copia el total del paso 4 (es ${c.s}).` };
      if (!near(num(v.d), c.d, 0.01)) return { ok: false, msg: `Multiplica ${c.s} × 0.9. Truco: quítale la décima parte: ${c.s} − ${fmt(c.s / 10)}.` };
      return { ok: true };
    },
  },
  {
    t: '¿Alcanza el presupuesto?',
    body: () => `<p>Tienen <b>$${PRES.toLocaleString('es-MX')}</b> para la kermés. Copia lo que pagas con descuento (paso 5) y resta.</p>
      <p class="hj-eq">${PRES} − ${inp('pg')} = ${inp('q', 's', '±')}</p>
      <p>¿Alcanza? ${sel('al', [['si', 'Sí alcanza (sobra o queda en 0)'], ['no', 'No alcanza (falta dinero)']])}</p>
      <p class="muted small">Si te sale negativo, escríbelo con signo menos, así: −30. Quiere decir que <b>falta</b> dinero.</p>`,
    check(v) {
      const c = cuentas(v);
      if (isNaN(num(v.d))) return { ok: false, msg: 'Primero termina el paso 5.' };
      if (!near(num(v.pg), c.d, 0.01)) return { ok: false, msg: `Copia lo que pagas del paso 5 (es ${fmt(c.d)}).` };
      const q = Math.round((PRES - c.d) * 100) / 100;
      if (!near(num(v.q), q, 0.01)) return { ok: false, msg: q < 0 ? `Revisa la resta. Pagas más de ${PRES}, así que el resultado lleva signo menos (−).` : 'Revisa la resta.' };
      if (v.al !== (q >= 0 ? 'si' : 'no')) return { ok: false, msg: 'Mira el signo del resultado y elige otra vez si alcanza.' };
      return { ok: true };
    },
  },
  conclusion([
    '¿Por qué es importante seguir el orden de las operaciones?',
    'Si no alcanza el dinero (o si sobra), ¿qué cambiarías de tu kermés?',
    '¿En qué otra compra de tu casa podrías usar una cuenta con descuento?',
  ]),
];

const demo = { o1: 12, o2: 20, o3: 12, o4: 36, g1: 4, g2: 8, g3: 2, g4: 4, g5: 12, n1: 9, n2: 4, n3: '−8', n4: 21,
  p: 30, r: 900, t: 750, s: 1650, s2: 1650, d: 1485, pg: 1485, q: 15, al: 'si',
  w1: 'Para que a todos nos salga igual', w2: 'Compraría más tortas con lo que sobra', w3: 'En el súper cuando hay ofertas de mayoreo' };

function resumen(v) {
  const t = (k) => String(v[k] ?? '').trim(); const c = cuentas(v);
  return ['📝 Hoja «La kermés: compras con presupuesto» (hecha en la plataforma)', '',
    `PASO 1. 8 + 4 × 3 = 8 + ${t('o1')} = ${t('o2')}; (8 + 4) × 3 = ${t('o3')} × 3 = ${t('o4')}`, '',
    `PASO 2. 3 × {2 + [12 − (5 − 1)] ÷ 4}: ${t('g1')} → ${t('g2')} → ${t('g3')} → ${t('g4')} → ${t('g5')}`, '',
    `PASO 3. (−3)² − 2 × (−4) + √16 = ${t('n1')} − (${fmt(num(v.n3))}) + ${t('n2')} = ${t('n4')}`, '',
    `PASO 4. Kermés para ${c.p} personas: refrescos ${c.p} × 2 × 15 = $${t('r')}; tortas ${c.p} × 25 = $${t('t')}; total $${t('s')}`, '',
    `PASO 5. Con 10 % de descuento: ${t('s2')} × 0.9 = $${t('d')}`, '',
    `PASO 6. ${PRES} − ${t('pg')} = ${fmt(num(v.q))} → ${v.al === 'si' ? 'Sí alcanza' : 'No alcanza (falta dinero)'}`, '',
    'PASO 7. Mi conclusión', `1) ${t('w1')}`, `2) ${t('w2')}`, `3) ${t('w3')}`, '',
    '✅ La plataforma revisó los 7 pasos y están correctos.'].join('\n');
}

export default { unit: '1.7', nombre: 'La kermés: compras con presupuesto', steps: STEPS, pts: [8, 9, 9, 10, 9, 9, 6], demo, resumen };
