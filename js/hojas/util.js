// Ayudas comunes de las hojas de evaluación (actividades que se califican solas).
import { esc } from '../ui.js';
export { esc };

// Lee un número escrito por el alumno: acepta $, espacios, signo − y coma decimal («2,5»).
export const num = (v) => {
  let s = String(v ?? '').trim().replace(/[$\s]/g, '').replace(/[−–]/g, '-');
  if (/^-?\d+,\d{1,3}$/.test(s) && !/^-?\d{1,3},\d{3}$/.test(s)) s = s.replace(',', '.');
  s = s.replace(/,/g, '');
  return s === '' || isNaN(+s) ? NaN : +s;
};
// Lee una fracción «1/4» (o un decimal) y devuelve su valor.
export const frac = (v) => { const s = String(v ?? '').trim().replace(/\s/g, ''); const m = s.match(/^(-?\d+)\/(\d+)$/); return m ? (+m[2] ? +m[1] / +m[2] : NaN) : num(s); };
export const near = (a, b, tol = 0.01) => Math.abs(a - b) <= tol;
// Las casillas que piden signo menos (−3) o fracción (1/4) usan el teclado normal: el teclado de números
// de muchos celulares NO tiene «−» ni «/», y los alumnos se quedaban atorados en ese paso.
export const inp = (k, w = 's', ph = '') => `<input class="ti hj-${w}" data-k="${k}" type="text" inputmode="${w === 't' || /[−±/]/.test(ph) ? 'text' : 'decimal'}" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="${ph}">`;
export const sel = (k, opts) => `<select class="ti hj-sel" data-k="${k}"><option value="">👉 Elige…</option>${opts.map(([v, t]) => `<option value="${v}">${t}</option>`).join('')}</select>`;
export const words = (s) => String(s || '').trim().split(/\s+/).filter((w) => /[a-záéíóúñ]/i.test(w)).length;
export const txt = (k) => `<textarea class="ti" rows="2" data-k="${k}"></textarea>`;
// Paso final de conclusión: 3 preguntas, mínimo 4 palabras cada una.
export const conclusion = (qs) => ({
  t: 'Mi conclusión (3 renglones)',
  body: () => `<p>Contesta con tus palabras (un renglón cada una):</p>${qs.map((q, i) => `<label class="hj-q">${i + 1}. ${q}</label>${txt('w' + (i + 1))}`).join('')}`,
  check(v) {
    const bad = qs.findIndex((_, i) => words(v['w' + (i + 1)]) < 4);
    return bad < 0 ? { ok: true } : { ok: false, msg: `Escribe un poco más en la pregunta ${bad + 1} (por lo menos 4 palabras).` };
  },
});
export const fmt = (x) => String(Math.round(x * 100) / 100).replace('-', '−');
