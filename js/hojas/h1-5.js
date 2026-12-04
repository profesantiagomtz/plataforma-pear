// Hoja «Mi problemario de potencias y raíces» (actividad de evaluación 1.5).
import { num, frac, near, inp, conclusion, fmt } from './util.js';

const STEPS = [
  {
    t: 'Mi video se hace viral (potencias)',
    body: () => `<p>Subes un video 📱. Cada persona que lo ve se lo manda a <b>sus amigos</b>. Tú eliges a cuántos amigos se lo manda cada quien (un número del <b>2 al 5</b>).</p>
      <p>Cada persona se lo manda a ${inp('n', 's', '2 a 5')} amigos.</p>
      <p>Ronda 1: lo reciben <b>(tu número)</b> personas.</p>
      <p>Ronda 2: tu número × tu número = ${inp('r2')} personas.</p>
      <p>Ronda 3: tu número × tu número × tu número = ${inp('r3')} personas.</p>
      <p>La ronda 3 se escribe corto así: tu número con un <b>chiquito arriba</b>. ¿Qué número va arriba? ${inp('e3')}</p>`,
    check(v) {
      const n = num(v.n);
      if (![2, 3, 4, 5].includes(n)) return { ok: false, msg: 'Elige un número del 2 al 5 (escríbelo en el primer cuadro).' };
      if (num(v.r2) !== n * n) return { ok: false, msg: `Ronda 2: multiplica ${n} × ${n}.` };
      if (num(v.r3) !== n ** 3) return { ok: false, msg: `Ronda 3: multiplica ${n} × ${n} × ${n}. Hazlo poco a poco: primero ${n} × ${n} = ${n * n}, luego × ${n}.` };
      if (num(v.e3) !== 3) return { ok: false, msg: 'El número chiquito de arriba dice <b>cuántas veces</b> multiplicaste. ¿Cuántas veces escribiste tu número en la ronda 3?' };
      return { ok: true };
    },
  },
  {
    t: 'Escribir corto (potencias)',
    body: () => `<p>Cuenta cuántas veces se repite el número y escribe el <b>chiquito de arriba</b>. Luego haz la cuenta.</p>
      <p class="hj-eq">2 × 2 × 2 × 2 × 2 = 2 con ${inp('a1')} arriba = ${inp('a2')}</p>
      <p class="hj-eq">10 × 10 × 10 = 10 con ${inp('b1')} arriba = ${inp('b2')}</p>`,
    check(v) {
      if (num(v.a1) !== 5) return { ok: false, msg: 'Cuenta cuántos 2 hay en la primera cuenta.' };
      if (num(v.a2) !== 32) return { ok: false, msg: 'Multiplica poco a poco: 2 × 2 = 4, × 2 = 8, × 2 = 16, × 2 = ?' };
      if (num(v.b1) !== 3) return { ok: false, msg: 'Cuenta cuántos 10 hay en la segunda cuenta.' };
      if (num(v.b2) !== 1000) return { ok: false, msg: '10 × 10 = 100, y 100 × 10 = ?' };
      return { ok: true };
    },
  },
  {
    t: 'Casos especiales',
    body: () => `<p>Recuerda: con <b>1</b> arriba, el número no cambia. Con <b>0</b> arriba, siempre da <b>1</b>. Con un número negativo, cuenta los signos menos.</p>
      <p class="hj-eq">7<sup>1</sup> = ${inp('c1')} &nbsp;&nbsp; 5<sup>0</sup> = ${inp('c2')}</p>
      <p class="hj-eq">(−2)<sup>2</sup> = (−2) × (−2) = ${inp('c3', 's', '±')} &nbsp;&nbsp; (−2)<sup>3</sup> = (−2) × (−2) × (−2) = ${inp('c4', 's', '±')}</p>
      <p class="muted small">Si el resultado es negativo, escríbelo con signo menos, así: −8.</p>`,
    check(v) {
      if (num(v.c1) !== 7) return { ok: false, msg: 'Con 1 arriba, el número se queda igual.' };
      if (num(v.c2) !== 1) return { ok: false, msg: 'Con 0 arriba, siempre da 1.' };
      if (num(v.c3) !== 4) return { ok: false, msg: '(−2) × (−2): menos por menos da <b>más</b>. ¿Cuánto es 2 × 2?' };
      if (num(v.c4) !== -8) return { ok: false, msg: 'Ya tienes (−2) × (−2) = 4. Ahora 4 × (−2): más por menos da <b>menos</b>.' };
      return { ok: true };
    },
  },
  {
    t: 'El atajo: misma base',
    body: () => `<p><b>2<sup>3</sup> × 2<sup>2</sup></b> es (2 × 2 × 2) × (2 × 2). Cuenta cuántos 2 hay en total:</p>
      <p class="hj-eq">3 + 2 = ${inp('d1')} → 2<sup>3</sup> × 2<sup>2</sup> = 2 con ${inp('d2')} arriba = ${inp('d3')}</p>
      <p>Al <b>dividir</b> con el mismo número abajo, los de arriba se <b>restan</b>:</p>
      <p class="hj-eq">5<sup>4</sup> ÷ 5<sup>2</sup> → 4 − 2 = ${inp('d4')} → 5 con ese número arriba = ${inp('d5')}</p>`,
    check(v) {
      if (num(v.d1) !== 5 || num(v.d2) !== 5) return { ok: false, msg: 'Al multiplicar, los números de arriba se <b>suman</b>: 3 + 2.' };
      if (num(v.d3) !== 32) return { ok: false, msg: '2 con 5 arriba es 2 × 2 × 2 × 2 × 2.' };
      if (num(v.d4) !== 2) return { ok: false, msg: 'Al dividir, se <b>restan</b>: 4 − 2.' };
      if (num(v.d5) !== 25) return { ok: false, msg: '5 con 2 arriba es 5 × 5.' };
      return { ok: true };
    },
  },
  {
    t: 'Cuando el de arriba es negativo',
    body: () => `<p>Mira la escalera: cada vez que el de arriba baja 1, el resultado se <b>divide entre 2</b> (se parte a la mitad).</p>
      <p class="hj-eq">2<sup>3</sup> = 8 → 2<sup>2</sup> = 4 → 2<sup>1</sup> = 2 → 2<sup>0</sup> = ${inp('f1')}</p>
      <p class="hj-eq">2<sup>−1</sup> = la mitad de 1 = ${inp('f2', 's', '1/2')} → 2<sup>−2</sup> = la mitad de esa mitad = ${inp('f3', 's', '1/?')}</p>
      <p class="muted small">Escribe las fracciones con una rayita, así: 1/2.</p>`,
    check(v) {
      if (num(v.f1) !== 1) return { ok: false, msg: 'La mitad de 2 es…' };
      if (!near(frac(v.f2), 0.5, 1e-9)) return { ok: false, msg: 'La mitad de 1 es un medio: escríbelo así 1/2.' };
      if (!near(frac(v.f3), 0.25, 1e-9)) return { ok: false, msg: 'La mitad de un medio es un cuarto: escríbelo así 1/4.' };
      return { ok: true };
    },
  },
  {
    t: 'Mi mural cuadrado (raíz cuadrada)',
    body: () => `<p>Vas a pintar un mural <b>cuadrado</b> 🎨. Tú eliges cuánto mide cada lado (de <b>2 a 12</b> metros).</p>
      <p>Cada lado mide ${inp('l', 's', '2 a 12')} metros.</p>
      <p>Área = lado × lado = ${inp('ar')} metros cuadrados.</p>
      <p>Ahora al revés: si solo sabes el área, la <b>raíz cuadrada</b> te da el lado. √(tu área) = ${inp('rl')} metros.</p>
      <p>Otro mural tiene <b>49</b> metros cuadrados. ¿Qué número por sí mismo da 49? √49 = ${inp('r49')} metros.</p>`,
    check(v) {
      const l = num(v.l);
      if (!(Number.isInteger(l) && l >= 2 && l <= 12)) return { ok: false, msg: 'Elige un lado entero del 2 al 12 (escríbelo en el primer cuadro).' };
      if (num(v.ar) !== l * l) return { ok: false, msg: `Multiplica ${l} × ${l}.` };
      if (num(v.rl) !== l) return { ok: false, msg: 'La raíz te regresa al lado: ¿qué número por sí mismo da tu área?' };
      if (num(v.r49) !== 7) return { ok: false, msg: 'Prueba con la tabla: 6 × 6 = 36, 7 × 7 = ?' };
      return { ok: true };
    },
  },
  conclusion([
    '¿Dónde has visto algo que crece muy rápido, como las potencias? (un video, un chisme, una plaga…)',
    '¿Para qué te sirve la raíz cuadrada en la vida real?',
    'Inventa un problema corto con una potencia o una raíz y escribe su respuesta.',
  ]),
];

const demo = { n: 3, r2: 9, r3: 27, e3: 3, a1: 5, a2: 32, b1: 3, b2: 1000, c1: 7, c2: 1, c3: 4, c4: '−8', d1: 5, d2: 5, d3: 32, d4: 2, d5: 25,
  f1: 1, f2: '1/2', f3: '1/4', l: 6, ar: 36, rl: 6, r49: 7,
  w1: 'Un video de TikTok que todos compartieron', w2: 'Para saber cuánto mide el lado de un terreno', w3: 'Un cuarto cuadrado de 16 metros cuadrados mide 4 metros por lado' };

function resumen(v) {
  const n = num(v.n), l = num(v.l), t = (k) => String(v[k] ?? '').trim();
  return ['📝 Hoja «Mi problemario de potencias y raíces» (hecha en la plataforma)', '',
    `PASO 1. Cada persona manda el video a ${n} amigos: ronda 2 = ${n} × ${n} = ${t('r2')}; ronda 3 = ${n}³ = ${t('r3')}`, '',
    `PASO 2. 2 × 2 × 2 × 2 × 2 = 2^${t('a1')} = ${t('a2')}; 10 × 10 × 10 = 10^${t('b1')} = ${t('b2')}`, '',
    `PASO 3. 7¹ = ${t('c1')}; 5⁰ = ${t('c2')}; (−2)² = ${t('c3')}; (−2)³ = ${fmt(num(v.c4))}`, '',
    `PASO 4. 2³ × 2² = 2^${t('d2')} = ${t('d3')}; 5⁴ ÷ 5² = 5^${t('d4')} = ${t('d5')}`, '',
    `PASO 5. 2⁰ = ${t('f1')}; 2⁻¹ = ${t('f2')}; 2⁻² = ${t('f3')}`, '',
    `PASO 6. Mural de ${l} m por lado: área = ${l} × ${l} = ${t('ar')} m²; √${t('ar')} = ${t('rl')}; √49 = ${t('r49')}`, '',
    'PASO 7. Mi conclusión', `1) ${t('w1')}`, `2) ${t('w2')}`, `3) ${t('w3')}`, '',
    '✅ La plataforma revisó los 7 pasos y están correctos.'].join('\n');
}

export default { unit: '1.5', nombre: 'Mi problemario de potencias y raíces', steps: STEPS, pts: [10, 8, 8, 8, 8, 10, 8], demo, resumen };
