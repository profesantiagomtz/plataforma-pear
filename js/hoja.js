// Hoja de trabajo interactiva (actividad de evaluación que se califica sola). Las hojas de cada propósito están en js/hojas/.
// El alumno rellena huecos, la plataforma revisa cada paso y al final la envía a TAREAS.
import { sb, $, $$, toast } from './ui.js';
import { logEvent } from './live.js';

import h13 from './hojas/h1-3.js';
import h15 from './hojas/h1-5.js';
import h16 from './hojas/h1-6.js';
import h17 from './hojas/h1-7.js';

// Hojas de evaluación por propósito. Cada una: { unit, nombre, steps, pts (suman 60), demo, resumen(v) }.
export const HOJAS = { '1.3': h13, '1.5': h15, '1.6': h16, '1.7': h17 };
export const hojaU = (unit) => HOJAS[unit] || h13;
// Respuestas de ejemplo (para la prueba automática).
export const demoDe = (unit) => hojaU(unit).demo;
export const demo = h13.demo;
export const pasosDe = (unit) => hojaU(unit).steps.length;

// Cuánto se respeta de cada paso según el intento en que salió bien.
const FACTOR = (t) => (t <= 1 ? 1 : t === 2 ? 0.8 : t === 3 ? 0.6 : 0.4);
const r2 = (x) => Math.round(x * 100) / 100;
export const sugerida = (first, unit) => Math.round(hojaU(unit).pts.reduce((a, pt, i) => a + (first[i] ? pt * FACTOR(first[i]) : 0), 0) * 10) / 10;
// Busca la hoja guardada en el avance de un módulo (module_progress.done).
export const hojaDe = (done) => { let c = null; Object.values(done || {}).forEach((d) => { if (Array.isArray(d?.c?.first)) c = d.c; }); return c; };
// Fecha en que el alumno terminó su hoja (o, en hojas viejas, la última vez que trabajó en ella).
export const hojaFin = (done, updatedAt) => { let at = null; Object.values(done || {}).forEach((d) => { if (Array.isArray(d?.c?.first)) at = d.c.fin || (d.at ? new Date(d.at).toISOString() : null); }); return at || updatedAt || null; };
export const pasosBien = (c) => (c?.first || []).filter((f) => f != null).length;
export const textoHoja = (c, unit) => hojaU(unit).resumen(c.v || {}) + intentos(c.first, c.tries || [], unit);

// Explicación para el alumno (se pone en la retroalimentación al calificar).
export function explicacion(first, tries, unit) {
  const H = hojaU(unit);
  const L = [`Tu calificación: ${sugerida(first, unit)} de 60 (60 es lo máximo de esta actividad).`, '', 'Así se calculó, paso por paso:'];
  H.steps.forEach((s, i) => {
    const f = first[i], pt = H.pts[i];
    if (f == null) { L.push(`✘ Paso ${i + 1}, ${s.t}: no lo terminaste bien → 0 de ${pt}.`); return; }
    const err = f - 1;
    L.push(`${err ? '•' : '✔'} Paso ${i + 1}, ${s.t}: bien al ${f === 1 || f === 3 ? f + '.er' : f + '.º'} intento${err ? ` (te equivocaste ${err} ${err === 1 ? 'vez' : 'veces'})` : ''} → ${r2(pt * FACTOR(f))} de ${pt}.`);
  });
  L.push('', 'Regla para todos: cada paso vale puntos. Si te sale bien al 1.er intento vale completo; al 2.º, el 80 %; al 3.º, el 60 %; al 4.º o más, el 40 %.',
    `Tocaste COMPROBAR ${tries.reduce((a, b) => a + (b || 0), 0)} veces en total.`);
  return L.join('\n');
}

function intentos(first, tries, unit) {
  const L = ['', '', '📊 INTENTOS PARA LLEGAR A LA RESPUESTA CORRECTA (los cuenta la plataforma)'];
  const ord = (t) => (t === 1 || t === 3 ? `${t}.er` : `${t}.º`);
  hojaU(unit).pts.forEach((pt, i) => L.push(first[i] ? `- Paso ${i + 1}: correcto al ${ord(first[i])} intento → ${r2(pt * FACTOR(first[i]))} de ${pt} pts` : `- Paso ${i + 1}: sin terminar → 0 de ${pt} pts`));
  L.push(`Total de veces que tocó COMPROBAR: ${tries.reduce((a, b) => a + (b || 0), 0)}`, `Calificación sugerida: ${sugerida(first, unit)} de 60 (60 = actividad perfecta)`,
    '(1.er intento = 100 % del paso, 2.º = 80 %, 3.º = 60 %, 4 o más = 40 %)');
  return L.join('\n');
}

async function enviar(profile, unit, v, extra) {
  const H = hojaU(unit);
  const { data: u } = await sb.from('units').select('id').eq('code', unit).maybeSingle();
  if (!u) throw new Error('No encontré el propósito ' + unit + '.');
  const { data: as } = await sb.from('assignments').select('id,title').eq('unit_id', u.id).eq('is_ae', true).eq('published', true).order('created_at', { ascending: false }).limit(1);
  const a = as?.[0];
  if (!a) throw new Error('Tu profe todavía no abre la tarea de esta actividad. Avísale y vuelve a intentarlo después.');
  const { data: s } = await sb.from('submissions').select('id,score,body,feedback').eq('assignment_id', a.id).eq('student_id', profile.id).maybeSingle();
  if (s && s.score != null) throw new Error('Tu profe ya calificó esta actividad; ya no se puede cambiar.');
  const body = H.resumen(v) + extra + (s?.body && !s.body.startsWith('📝 Hoja') ? '\n\n— Lo que habías escrito antes —\n' + s.body : '');
  // Al actualizar se CONSERVA la fecha de la primera entrega: si el alumno vuelve a abrir su hoja o toca
  // COMPROBAR otra vez después de la fecha límite, no debe aparecer como «entregada tarde».
  // feedback: null porque la base no deja al alumno actualizar si su profe dejó un comentario sin calificación.
  const row = { assignment_id: a.id, student_id: profile.id, body };
  const { error } = s ? await sb.from('submissions').update({ ...row, feedback: null }).eq('id', s.id) : await sb.from('submissions').insert({ ...row, submitted_at: new Date().toISOString() });
  if (error) throw error;
  logEvent('submit', null, null, { title: a.title });
  return a;
}

export function hojaPage(p, ctx, head) {
  const H = hojaU(p.unit); const STEPS = H.steps; const N = STEPS.length;
  ctx.act = {
    manual: true, practice: true,
    mount(root, done, saved) {
      const v = { ...(saved?.c?.v || {}) }; const ok = STEPS.map(() => false);
      const tries = STEPS.map((_, i) => saved?.c?.tries?.[i] || 0); const first = STEPS.map((_, i) => saved?.c?.first?.[i] ?? null);
      const cards = $$('.hj-step', root); let sent = !!saved?.c?.sent;
      const fields = $$('[data-k]', root);
      fields.forEach((f) => { if (v[f.dataset.k] != null) f.value = v[f.dataset.k]; });
      const read = () => fields.forEach((f) => { v[f.dataset.k] = f.value; });
      const n = () => ok.filter(Boolean).length;
      const paint = () => {
        cards.forEach((c, i) => c.classList.toggle('ok', ok[i]));
        $('.pgs i', root).style.width = (n() / STEPS.length * 100) + '%';
        $('.pgl', root).textContent = `${n()} de ${STEPS.length} pasos correctos`;
        $('.hj-send', root).hidden = n() < STEPS.length;
      };
      let fin = saved?.c?.fin || null; // cuándo terminó los 7 pasos por primera vez (sirve para saber si fue a tiempo)
      const report = (quiet) => { if (!fin && first.every((f) => f != null)) fin = new Date().toISOString(); done({ n: n(), tot: STEPS.length, c: { v: { ...v }, ok: [...ok], tries: [...tries], first: [...first], sent, fin }, quiet }); };
      // Al volver a entrar se revisa en silencio lo que ya tenía.
      // Un paso solo cuenta si el alumno tocó COMPROBAR y salió correcto.
      STEPS.forEach((s, i) => { ok[i] = first[i] != null && s.check(v).ok; }); paint();
      // Si ya tenía los 7 pasos bien pero la hoja no llegó a su profe, se envía sola (sin avisos).
      if (n() === STEPS.length && !sent && !ctx.preview) enviar(ctx.profile, p.unit, v, intentos(first, tries, p.unit)).then(() => { sent = true; report(true); $('.hj-sent', root).hidden = false; }).catch(() => {});
      cards.forEach((c, i) => {
        $('[data-hc]', c).addEventListener('click', () => {
          read(); const r = STEPS[i].check(v); ok[i] = r.ok; const f = $('.gf', c);
          if (first[i] == null && $$('[data-k]', c).some((x) => String(x.value).trim())) { tries[i]++; if (r.ok) first[i] = tries[i]; }
          f.className = 'gf ' + (r.ok ? 'ok' : 'bad');
          f.innerHTML = r.ok ? '✅ <b>¡Bien!</b> Este paso está correcto.' : '❌ ' + r.msg;
          if (!r.ok) { c.classList.add('shake'); setTimeout(() => c.classList.remove('shake'), 400); }
          paint(); report(false);
          if (r.ok && cards[i + 1] && !ok[i + 1]) cards[i + 1].scrollIntoView({ behavior: 'smooth', block: 'start' });
          if (n() === STEPS.length) { $('.hj-send', root).scrollIntoView({ behavior: 'smooth', block: 'center' });
            // Se envía sola al terminar, por si el alumno no toca el botón.
            if (r.ok && !ctx.preview) enviar(ctx.profile, p.unit, v, intentos(first, tries, p.unit)).then(() => { sent = true; report(true); $('.hj-sent', root).hidden = false; toast('¡Tu hoja ya le llegó a tu profe! ✔', 'ok'); }).catch((err) => toast(err.message || 'No se pudo enviar. Toca el botón azul.', 'err')); }
        });
        $$('[data-k]', c).forEach((f) => f.addEventListener('input', () => { if (ok[i]) { ok[i] = false; $('.gf', c).innerHTML = '✏️ Cambiaste algo: toca <b>COMPROBAR</b> otra vez.'; $('.gf', c).className = 'gf'; paint(); } }));
        $$('[data-k]', c).forEach((f) => f.addEventListener('change', () => { read(); report(true); }));
      });
      $('[data-send]', root).addEventListener('click', async (e) => {
        const b = e.currentTarget; read();
        if (STEPS.some((s, i) => !s.check(v).ok || first[i] == null)) { toast('Revisa otra vez los pasos: alguno cambió.', 'err'); return; }
        if (ctx.preview) { toast('Vista de profe: aquí el alumno envía su hoja a TAREAS.', 'ok'); return; }
        b.disabled = true; const old = b.textContent; b.textContent = 'Enviando…';
        try { await enviar(ctx.profile, p.unit, v, intentos(first, tries, p.unit)); sent = true; report(false); $('.hj-sent', root).hidden = false; toast('¡Hoja enviada a tu profe! ✔', 'ok'); }
        catch (err) { toast(err.message || 'No se pudo enviar. Inténtalo otra vez.', 'err'); }
        finally { b.disabled = false; b.textContent = old; }
      });
    },
  };
  return `${head(p)}${p.intro ? `<p class="lp">${p.intro}</p>` : ''}
    <div class="pgs"><i></i></div><div class="muted small pgl"></div>
    ${STEPS.map((s, i) => `<section class="gs hj-step"><div class="gq"><span class="qn">${i + 1}</span><div class="qt"><b>Paso ${i + 1}.</b> ${s.t}</div></div>
      <div class="hj-body">${s.body()}</div>
      <div class="chk"><button class="btn" data-hc>✅ COMPROBAR paso ${i + 1}</button></div><div class="gf" role="status"></div></section>`).join('')}
    <div class="co co-def hj-send" hidden><div class="co-l">📤 Último paso: enviar</div>
      <p>¡Terminaste los ${N} pasos! 🎉 Toca el <b>botón azul</b> para mandarle tu hoja a tu profe. Se guarda en <b>TAREAS</b> como tu entrega.</p>
      <p class="center"><button class="btn big" data-send>📤 ENVIAR A MI PROFE</button></p>
      <p class="hj-sent okcard" hidden>✔ Enviada. Si cambias algo, vuelve a tocar el botón azul para actualizarla.</p></div>`;
}
