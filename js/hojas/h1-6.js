// Hoja «Mi viaje a Estados Unidos» (actividad de evaluación 1.6: conversiones).
import { num, near, inp, sel, conclusion } from './util.js';

const STEPS = [
  {
    t: 'Calentamiento: unidades de aquí',
    body: () => `<p>Regla: si la unidad nueva es <b>más chica</b>, el número crece → <b>multiplicas</b>. Si es <b>más grande</b>, el número se hace chico → <b>divides</b>.</p>
      <p class="hj-eq">3 km = 3 × 1 000 = ${inp('a1')} metros</p>
      <p class="hj-eq">2 m = 2 × 100 = ${inp('a2')} centímetros</p>
      <p class="hj-eq">2 500 g = 2 500 ÷ 1 000 = ${inp('a3')} kg</p>
      <p class="hj-eq">1.5 L = 1.5 × 1 000 = ${inp('a4')} mL</p>`,
    check(v) {
      if (num(v.a1) !== 3000) return { ok: false, msg: '3 × 1 000: ponle tres ceros al 3.' };
      if (num(v.a2) !== 200) return { ok: false, msg: '2 × 100: ponle dos ceros al 2.' };
      if (num(v.a3) !== 2.5) return { ok: false, msg: 'Divide 2 500 entre 1 000: el punto se mueve 3 lugares a la izquierda.' };
      if (num(v.a4) !== 1500) return { ok: false, msg: '1.5 × 1 000: el punto se mueve 3 lugares a la derecha.' };
      return { ok: true };
    },
  },
  {
    t: 'Mi viaje: la distancia',
    body: () => `<p>Elige a qué ciudad viajas 🚗. En Estados Unidos las distancias están en <b>millas</b>. <b>1 milla ≈ 1.6 km</b>.</p>
      <p>Viajo a: ${sel('ciudad', [['sa', 'San Antonio (unas 250 millas)'], ['ho', 'Houston (unas 350 millas)'], ['da', 'Dallas (unas 500 millas)']])}</p>
      <p class="hj-eq">Millas: ${inp('mi')} × 1.6 = ${inp('km')} km</p>`,
    check(v) {
      const M = { sa: 250, ho: 350, da: 500 }[v.ciudad];
      if (!M) return { ok: false, msg: 'Primero elige tu ciudad en la lista.' };
      if (num(v.mi) !== M) return { ok: false, msg: `Escribe las millas de tu ciudad (están en la lista: ${M}).` };
      if (!near(num(v.km), M * 1.6, 0.5)) return { ok: false, msg: `Multiplica ${M} × 1.6. Truco: ${M} × 1 = ${M}, ${M} × 0.6 = ${M * 0.6}; súmalos.` };
      return { ok: true };
    },
  },
  {
    t: 'Qué tan rápido (rapidez)',
    body: () => `<p>Un letrero dice que puedes ir máximo a <b>60 millas por hora</b>.</p>
      <p class="hj-eq">60 × 1.6 = ${inp('v1')} km por hora</p>
      <p>Para pasar de km por hora a <b>metros por segundo</b>, divide entre <b>3.6</b>:</p>
      <p class="hj-eq">72 km/h ÷ 3.6 = ${inp('v2')} metros por segundo</p>`,
    check(v) {
      if (!near(num(v.v1), 96, 0.01)) return { ok: false, msg: '60 × 1.6: primero 60 × 1 = 60, luego 60 × 0.6 = 36. Súmalos.' };
      if (!near(num(v.v2), 20, 0.01)) return { ok: false, msg: 'Divide 72 entre 3.6 (puedes hacer 720 ÷ 36).' };
      return { ok: true };
    },
  },
  {
    t: 'Gasolina y maleta',
    body: () => `<p>Allá la gasolina se vende en <b>galones</b>: <b>1 galón ≈ 3.8 litros</b>. Y el peso en <b>libras</b>: <b>1 libra ≈ 0.45 kg</b>.</p>
      <p class="hj-eq">Cargo 10 galones: 10 × 3.8 = ${inp('g1')} litros</p>
      <p class="hj-eq">Mi maleta pesa 40 libras: 40 × 0.45 = ${inp('g2')} kg</p>`,
    check(v) {
      if (!near(num(v.g1), 38, 0.01)) return { ok: false, msg: 'Multiplicar por 10 es mover el punto un lugar a la derecha: 3.8 → ?' };
      if (!near(num(v.g2), 18, 0.01)) return { ok: false, msg: '40 × 0.45: haz 4 × 45 = 180, y quítale un cero.' };
      return { ok: true };
    },
  },
  {
    t: 'El clima (de °F a °C)',
    body: () => `<p>El pronóstico dice <b>95 °F</b>. Para pasarlo a °C: <b>resta 32</b>, luego <b>multiplica por 5</b> y al final <b>divide entre 9</b>.</p>
      <p class="hj-eq">95 − 32 = ${inp('t1')} → × 5 = ${inp('t2')} → ÷ 9 = ${inp('t3')} °C</p>
      <p>¿Hace calor o frío? ${sel('tc', [['calor', 'Hace calor ☀️'], ['frio', 'Hace frío 🥶']])}</p>`,
    check(v) {
      if (num(v.t1) !== 63) return { ok: false, msg: '95 − 32 = ?' };
      if (num(v.t2) !== 315) return { ok: false, msg: '63 × 5: haz 60 × 5 = 300 y 3 × 5 = 15; súmalos.' };
      if (num(v.t3) !== 35) return { ok: false, msg: '315 ÷ 9 = ? (9 × 35 = 315)' };
      if (v.tc !== 'calor') return { ok: false, msg: '35 °C es mucho calor. Elige otra vez.' };
      return { ok: true };
    },
  },
  {
    t: 'Números enormes y chiquitos (notación científica)',
    body: () => `<p>Para escribir corto un número enorme: pon el punto <b>después del primer número</b> y cuenta <b>cuántos saltos</b> dio el punto. Esos saltos van arriba del 10.</p>
      <p class="hj-eq">400 000 metros = 4 × 10 con ${inp('s1')} arriba</p>
      <p class="hj-eq">150 000 000 km (de la Tierra al Sol) = ${inp('s2')} × 10 con ${inp('s3')} arriba</p>
      <p>Si el número es <b>chiquito</b> (0.00…), el de arriba lleva <b>signo menos</b>:</p>
      <p class="hj-eq">0.003 metros = 3 × 10 con ${inp('s4', 's', '−?')} arriba</p>`,
    check(v) {
      if (num(v.s1) !== 5) return { ok: false, msg: 'Cuenta los ceros de 400 000: el punto salta una vez por cada cero.' };
      if (num(v.s2) !== 1.5) return { ok: false, msg: 'Pon el punto después del primer número: 1.5' };
      if (num(v.s3) !== 8) return { ok: false, msg: 'De 150 000 000 a 1.5 el punto salta 8 lugares. Cuenta las cifras después del 1.' };
      if (num(v.s4) !== -3) return { ok: false, msg: 'En 0.003 el punto salta 3 lugares a la derecha para llegar al 3. Como es chiquito, lleva menos: −3.' };
      return { ok: true };
    },
  },
  conclusion([
    '¿Qué conversión te costó más trabajo y por qué?',
    '¿Por qué es importante que todos usemos las mismas unidades?',
    'Si vas a comprar algo por internet de Estados Unidos, ¿qué medida tendrías que convertir?',
  ]),
];

const demo = { a1: 3000, a2: 200, a3: 2.5, a4: 1500, ciudad: 'sa', mi: 250, km: 400, v1: 96, v2: 20, g1: 38, g2: 18, t1: 63, t2: 315, t3: 35, tc: 'calor',
  s1: 5, s2: 1.5, s3: 8, s4: '−3',
  w1: 'La de grados porque tiene tres pasos', w2: 'Para no confundirnos al comprar o viajar', w3: 'Las pulgadas de una pantalla o las libras' };

const CIUDAD = { sa: 'San Antonio', ho: 'Houston', da: 'Dallas' };
function resumen(v) {
  const t = (k) => String(v[k] ?? '').trim();
  return ['📝 Hoja «Mi viaje a Estados Unidos» (hecha en la plataforma)', '',
    `PASO 1. 3 km = ${t('a1')} m; 2 m = ${t('a2')} cm; 2 500 g = ${t('a3')} kg; 1.5 L = ${t('a4')} mL`, '',
    `PASO 2. Viajo a ${CIUDAD[v.ciudad] || '?'}: ${t('mi')} millas × 1.6 = ${t('km')} km`, '',
    `PASO 3. 60 millas/h × 1.6 = ${t('v1')} km/h; 72 km/h ÷ 3.6 = ${t('v2')} m/s`, '',
    `PASO 4. 10 galones × 3.8 = ${t('g1')} L; 40 libras × 0.45 = ${t('g2')} kg`, '',
    `PASO 5. 95 °F: 95 − 32 = ${t('t1')}, × 5 = ${t('t2')}, ÷ 9 = ${t('t3')} °C (hace ${v.tc === 'calor' ? 'calor' : 'frío'})`, '',
    `PASO 6. 400 000 = 4 × 10^${t('s1')}; 150 000 000 = ${t('s2')} × 10^${t('s3')}; 0.003 = 3 × 10^${t('s4')}`, '',
    'PASO 7. Mi conclusión', `1) ${t('w1')}`, `2) ${t('w2')}`, `3) ${t('w3')}`, '',
    '✅ La plataforma revisó los 7 pasos y están correctos.'].join('\n');
}

export default { unit: '1.6', nombre: 'Mi viaje a Estados Unidos', steps: STEPS, pts: [8, 10, 8, 8, 10, 10, 6], demo, resumen };
