import { sb, esc, md, modal, $, $$, run, toast, fmtDate, fmtDateTime, todayStr, parseDay, dayName, signedUrl, uploadFile, safeName, isUrl, computeGrades, fmtNum } from './ui.js';
import { calendarView, profileView, gradeBadge } from './shared.js';
import { moduloView } from './modulo.js';
import { OCULTOS } from './config.js';
import { ediemsView } from './ediems.js';
import { datosView } from './datos.js';
import { logEvent } from './live.js';
import { fotosAPdf } from './fotospdf.js';

const empty = (t) => `<div class="empty">${esc(t)}</div>`;
// Tareas de propósitos bloqueados (OCULTOS): no se muestran al alumno; sus calificaciones guardadas no cambian.
const sinOcultas = (asg, units) => { const hid = new Set(units.filter((u) => OCULTOS.includes(u.code)).map((u) => u.id)); return asg.filter((a) => !hid.has(a.unit_id)); };

async function inicio(el, { profile }) {
  const today = todayStr();
  const [{ data: ann }, { data: asg }, { data: subs }, { data: sch }, { data: units }] = await Promise.all([
    sb.from('announcements').select('*').order('pinned', { ascending: false }).order('created_at', { ascending: false }).limit(5),
    sb.from('assignments').select('*').order('due_at', { nullsFirst: false }),
    sb.from('submissions').select('*').eq('student_id', profile.id),
    sb.from('schedule').select('*').gte('day', today).order('day').order('ord').limit(6),
    sb.from('units').select('*').order('ord'),
  ]);
  const done = new Set(subs.map((s) => s.assignment_id));
  const pending = sinOcultas(asg, units).filter((a) => !done.has(a.id)).slice(0, 5);
  const g = computeGrades(units, asg, subs);
  const nextDay = sch[0]?.day;
  const nextItems = sch.filter((s) => s.day === nextDay);
  const first = profile.full_name.split(' ')[0];
  el.innerHTML = `<div class="head"><h1>Hola, ${esc(first)} 👋</h1></div>
  <div class="stats">
    <div class="stat"><b>${pending.length}</b><span>Tareas pendientes</span></div>
    <div class="stat"><b>${fmtNum(g.total)}</b><span>Puntos acumulados de 100</span></div>
    <div class="stat"><b>${nextDay ? `${parseDay(nextDay).getDate()}/${parseDay(nextDay).getMonth() + 1}` : '—'}</b><span>Próxima sesión${nextItems[0] ? ': ' + esc(nextItems[0].label) : ''}</span></div>
  </div>
  ${ann.length ? `<div class="card"><h2>Avisos</h2><div class="list">${ann.map((a) => `<div class="item" style="align-items:flex-start"><div class="grow"><div class="t">${a.pinned ? '📌 ' : ''}${esc(a.title)}</div><div class="pre small">${esc(a.body)}</div><div class="muted small">${fmtDate(a.created_at)}</div></div></div>`).join('')}</div></div>` : ''}
  <div class="card"><h2>Por entregar</h2>${pending.length ? `<div class="list">${pending.map((a) => `<a class="item" href="#/tareas/${a.id}"><div class="grow"><div class="t">${esc(a.title)}</div><div class="muted small">${a.due_at ? 'Entrega: ' + fmtDateTime(a.due_at) : 'Sin fecha límite'}</div></div>${a.is_ae ? '<span class="badge warn">Evaluación</span>' : ''}</a>`).join('')}</div>` : empty('¡Estás al día! 🎉')}</div>`;
}

const MATRANK = (m) => (m.kind === 'module' ? 0 : /Contenidos/.test(m.title) ? 1 : /Apuntes/.test(m.title) ? 2 : /Ejemplos/.test(m.title) ? 3 : /Ejercicios/.test(m.title) ? 4 : /Práctica/.test(m.title) ? 5 : 6);
const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
const shortDay = (s) => { const d = new Date(s + 'T12:00:00'); return `${d.getDate()} ${MONTHS[d.getMonth()]}`; };

export async function material(el, { preview, profile, showHidden } = {}) {
  const none = Promise.resolve({ data: [] });
  const [{ data: units }, { data: mats0 }, { data: asg0 }, { data: sch }, { data: prog }, { data: subs }] = await Promise.all([
    sb.from('units').select('*').order('ord'),
    sb.from('materials').select('*').order('created_at'),
    sb.from('assignments').select('id,unit_id,title,is_ae,due_at,published').order('created_at'),
    sb.from('schedule').select('day,unit_code,kind').in('kind', ['clase', 'ae']).order('day'),
    profile?.id ? sb.from('module_progress').select('module,pct').eq('student_id', profile.id) : none,
    profile?.id ? sb.from('submissions').select('assignment_id,score').eq('student_id', profile.id) : none,
  ]);
  // El docente ve exactamente lo que ve un alumno (lo oculto y lo «solo docente» no aparece), salvo que lo pida.
  const hid = new Set(units.filter((u) => OCULTOS.includes(u.code)).map((u) => u.id));
  const mats0b = preview && showHidden ? mats0 : mats0.filter((m) => !hid.has(m.unit_id)); // propósitos bloqueados para alumnos
  const mats = preview && !showHidden ? mats0b.filter((m) => m.published && !m.teacher_only) : mats0b;
  const asg1 = preview && showHidden ? asg0 : sinOcultas(asg0, units);
  const asg = preview && !showHidden ? asg1.filter((a) => a.published) : asg1;
  const pg = Object.fromEntries((prog || []).map((p) => [p.module, p.pct])); const sm = Object.fromEntries((subs || []).map((s) => [s.assignment_id, s]));
  const blocks = units.map((u) => ({ u, items: mats.filter((m) => m.unit_id === u.id).sort((a, b) => MATRANK(a) - MATRANK(b)), tasks: asg.filter((a) => a.unit_id === u.id) }));
  const loose = mats.filter((m) => !m.unit_id);
  if (loose.length) blocks.push({ u: { code: '', title: 'Resumen general del curso', contents: [] }, items: loose, tasks: [] });
  const shown = blocks.filter((b) => b.items.length || b.tasks.length);
  const itemHtml = (m, n) => `<div class="item" style="align-items:flex-start"><span class="qn">${n}</span><div style="font-size:1.4rem">${{ link: '🔗', video: '▶️', file: '📄', text: '📝', module: '🎓' }[m.kind]}</div><div class="grow"><div class="t">${esc(m.title.replace(/^\d\.\d\s·\s/, ''))}${m.kind === 'module' && !preview ? ` <span class="badge ${pg[m.url] >= 100 ? 'ok' : 'info'}">${pg[m.url] ?? 0} %</span>` : ''}${preview && m.teacher_only ? ' <span class="badge brand">🔒 Solo docente · no visible</span>' : preview && !m.published ? ' <span class="badge warn">🙈 Oculto · no visible</span>' : ''}</div>${m.description ? `<div class="muted small pre">${esc(m.description)}</div>` : ''}</div><button class="btn ${m.kind === 'module' ? '' : 'soft'} sm" data-open="${m.id}">${m.kind === 'text' ? 'Leer' : m.kind === 'module' ? 'Iniciar' : 'Abrir'}</button></div>`;
  const taskHtml = (a, n) => { const s = sm[a.id]; return `<a class="item" href="#/tareas/${a.id}"><span class="qn">${n}</span><div style="font-size:1.4rem">✅</div><div class="grow"><div class="t">${a.is_ae ? 'Tarea de evaluación' : 'Tarea'}: ${esc(a.title)}${preview && !a.published ? ' <span class="badge warn">🙈 Oculta · no visible</span>' : ''}</div><div class="muted small">${a.due_at ? 'Entrega: ' + fmtDateTime(a.due_at) : 'Sin fecha límite'}</div></div>${s ? (s.score != null ? `<span class="badge ok">Calificada</span>` : '<span class="badge info">Entregada</span>') : '<span class="badge warn">Pendiente</span>'}</a>`; };
  el.innerHTML = `${preview ? '' : '<div class="head"><h1>Material</h1></div>'}` + (shown.length ? `
    <div class="toc"><span class="muted small">Ir a:</span>${shown.filter((b) => b.u.code).map((b) => `<button class="chip" data-goto="u-${esc(b.u.code)}">${esc(b.u.code)}</button>`).join('')}</div>` + shown.map(({ u, items, tasks }) => { const days = sch.filter((s) => s.unit_code === u.code).map((s) => s.day);
    return `<details class="unit" id="u-${esc(u.code)}" open><summary>${u.code ? `<span class="code">${esc(u.code)}</span>` : ''}${esc(u.title)}<span class="badge">${items.length + tasks.length}</span></summary>
    <div class="body">${u.code ? `<div class="chips" style="margin-bottom:4px"><span class="chip">⏱️ ${u.hours} horas</span><span class="chip">⭐ Vale ${u.weight} %</span>${days.length ? `<span class="chip">📅 ${shortDay(days[0])} → ${shortDay(days[days.length - 1])}</span>` : ''}</div>` : ''}
    ${items.map((m, i) => itemHtml(m, i + 1)).join('')}${tasks.map((a, i) => taskHtml(a, items.length + i + 1)).join('')}</div></details>`; }).join('') : empty('Aún no hay material publicado.'));
  $$('[data-goto]', el).forEach((b) => b.onclick = () => document.getElementById(b.dataset.goto)?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
  $$('[data-open]', el).forEach((b) => b.onclick = () => run(b, async () => {
    const m = mats.find((x) => x.id === b.dataset.open);
    if (m.kind === 'module') { location.hash = '#/modulo/' + m.url; return; }
    logEvent('open_material', null, null, { title: m.title });
    if (m.kind === 'text') { modal(m.title, `<div class="md">${md(m.body)}</div>`, { wide: true }); return; }
    const url = m.kind === 'file' ? await signedUrl('materials', m.file_path) : m.url;
    if (!isUrl(url)) throw new Error('Enlace no válido');
    window.open(url, '_blank', 'noopener');
  }));
}

export async function tareasPreview(el, { showHidden } = {}) {
  const [{ data: asg0 }, { data: units }] = await Promise.all([sb.from('assignments').select('*').order('due_at', { nullsFirst: false }), sb.from('units').select('id,code')]);
  const asg = showHidden ? asg0 : sinOcultas(asg0, units).filter((a) => a.published);
  const uc = Object.fromEntries(units.map((u) => [u.id, u.code]));
  el.innerHTML = asg.length ? `<div class="list">${asg.map((a) => `<div class="card flat" style="margin:0"><div class="t"><b>${esc(a.title)}</b> ${a.published ? '' : '<span class="badge warn">Borrador · no visible</span>'} ${a.is_ae ? '<span class="badge warn">Evaluación</span>' : ''}</div>
    <div class="muted small">${uc[a.unit_id] ? 'Propósito ' + uc[a.unit_id] + ' · ' : ''}${a.due_at ? 'Entrega: ' + fmtDateTime(a.due_at) : 'Sin fecha límite'}</div><p class="pre small">${esc(a.instructions || 'Sin instrucciones adicionales.')}</p>
    <button class="btn" disabled>Enviar entrega (desactivado en vista previa)</button></div>`).join('')}</div>` : empty('Aún no hay tareas.');
}

async function tareas(el, { profile, param }) {
  if (param[0]) return tareaDetalle(el, profile, param[0]);
  let [{ data: asg }, { data: subs }, { data: units }] = await Promise.all([
    sb.from('assignments').select('*').order('due_at', { nullsFirst: false }),
    sb.from('submissions').select('*').eq('student_id', profile.id),
    sb.from('units').select('id,code'),
  ]);
  asg = sinOcultas(asg, units);
  const sm = new Map(subs.map((s) => [s.assignment_id, s])); const uc = Object.fromEntries(units.map((u) => [u.id, u.code]));
  let tab = 'p';
  const draw = () => {
    const list = asg.filter((a) => (tab === 'p') === !sm.has(a.id));
    $('#lst', el).innerHTML = list.length ? list.map((a) => { const s = sm.get(a.id); const late = !s && a.due_at && new Date(a.due_at) < new Date();
      return `<a class="item" href="#/tareas/${a.id}"><div class="grow"><div class="t">${esc(a.title)}</div><div class="muted small">${uc[a.unit_id] ? 'Propósito ' + uc[a.unit_id] + ' · ' : ''}${a.due_at ? 'Entrega: ' + fmtDateTime(a.due_at) : 'Sin fecha límite'}</div></div>${a.is_ae ? '<span class="badge warn">Evaluación</span>' : ''}${late ? '<span class="badge bad">Vencida</span>' : ''}${s ? gradeBadge(s.score, a) : ''}</a>`; }).join('') : empty(tab === 'p' ? 'No tienes tareas pendientes 🎉' : 'Aún no has entregado tareas.');
    $$('.tabs button', el).forEach((b) => b.classList.toggle('on', b.dataset.t === tab));
  };
  el.innerHTML = `<div class="head"><h1>Tareas</h1></div><div class="tabs"><button data-t="p">Pendientes</button><button data-t="e">Entregadas</button></div><div class="list" id="lst"></div>`;
  $$('.tabs button', el).forEach((b) => b.onclick = () => { tab = b.dataset.t; draw(); });
  draw();
}

async function tareaDetalle(el, profile, id) {
  const [{ data: a }, { data: s }] = await Promise.all([
    sb.from('assignments').select('*').eq('id', id).maybeSingle(),
    sb.from('submissions').select('*').eq('assignment_id', id).eq('student_id', profile.id).maybeSingle(),
  ]);
  if (a?.unit_id) { const { data: u } = await sb.from('units').select('code').eq('id', a.unit_id).maybeSingle(); if (u && OCULTOS.includes(u.code)) { el.innerHTML = empty('🔒 Esta tarea ya no está disponible.') + '<p class="center"><a href="#/tareas">← Volver</a></p>'; return; } }
  if (!a) { el.innerHTML = empty('Tarea no encontrada.') + '<p class="center"><a href="#/tareas">← Volver</a></p>'; return; }
  const locked = s && s.score != null;
  el.innerHTML = `<p><a href="#/tareas">← Tareas</a></p>
  <div class="card"><h1>${esc(a.title)}</h1><div>${a.is_ae ? '<span class="badge warn">Actividad de evaluación</span> ' : ''}<span class="badge">${a.due_at ? 'Entrega: ' + fmtDateTime(a.due_at) : 'Sin fecha límite'}</span></div>
    <p class="pre">${esc(a.instructions || 'Sin instrucciones adicionales.')}</p></div>
  ${!locked && s?.feedback ? `<div class="card"><h2>💬 Mensaje de tu profe</h2><div class="msg info pre">${esc(s.feedback)}</div><p class="muted small">Corrige lo que te pide y vuelve a tocar el botón azul <b>«Actualizar entrega»</b>.</p></div>` : ''}
  ${locked ? `<div class="card"><h2>Calificación</h2><p>${gradeBadge(s.score, a)}</p>${s.feedback ? `<div class="msg info pre">${esc(s.feedback)}</div>` : ''}</div>` : ''}
  <div class="card"><h2>${s ? 'Tu entrega' : 'Entregar'}</h2>
    ${s ? `<p class="muted small">Entregado: ${fmtDateTime(s.submitted_at)}</p>${s.file_path ? '<div class="msg ok">✅ Tu profe sí recibió tu archivo o foto.</div>' : s.link_url ? '<div class="msg ok">✅ Tu profe recibió tu enlace.</div>' : `<div class="msg err">⚠️ Tu entrega <b>NO tiene archivo ni foto</b>. Tu profe solo ve lo que escribiste.${locked ? '' : ' Si querías mandar tu evidencia: toca <b>«Archivo o foto»</b>, elige tu foto y presiona el botón azul <b>«Actualizar entrega»</b>.'}</div>`}` : ''}
    <form id="f"><label for="b">Respuesta o comentarios</label><textarea id="b" ${locked ? 'disabled' : ''}>${esc(s?.body)}</textarea>
    <label for="l">Enlace (Drive, video, etc.)</label><input id="l" type="url" placeholder="https://" value="${esc(s?.link_url)}" ${locked ? 'disabled' : ''}>
    <label for="fi">Archivo o fotos de tu evidencia (obligatorio)</label><p class="muted small" style="margin:0 0 6px">📸 ¿Lo hiciste en tu cuaderno? Puedes elegir <b>varias fotos a la vez</b> (mantén presionada una foto y marca las demás). Se juntan solas en un PDF.<br>📄 O elige <b>un solo</b> archivo PDF o Word.</p><input id="fi" type="file" multiple accept="image/*,.pdf,.doc,.docx,.ppt,.pptx,.xls,.xlsx,.zip,video/*" ${locked ? 'disabled' : ''}><div id="fn" class="small"></div>
    ${s?.file_path ? `<p class="small"><button type="button" class="linkbtn" id="vf">Ver archivo enviado</button></p>` : ''}
    <div id="m"></div>${locked ? '<p class="muted small">Ya fue calificada; no se puede modificar.</p>' : `<button class="btn block">${s ? 'Actualizar entrega' : 'Enviar entrega'}</button>`}</form></div>`;
  $('#vf', el)?.addEventListener('click', (e) => run(e.target, async () => window.open(await signedUrl('submissions', s.file_path), '_blank', 'noopener')));
  const msg = (t, k = 'err') => { $('#m', el).innerHTML = t ? `<div class="msg ${k}">${t}</div>` : ''; };
  const MAX = 25 * 1024 * 1024;
  const esFoto = (f) => f.type.startsWith('image/') || /\.(jpe?g|png|heic|heif|webp|gif|bmp)$/i.test(f.name);
  // Revisa lo que eligió: varias fotos (se juntan en PDF) o un solo archivo.
  const revisar = (fs) => {
    if (fs.length > 1 && !fs.every(esFoto)) throw new Error('Si eliges varios archivos, <b>todos deben ser fotos</b>. Si tienes un PDF o Word, mándalo solo.');
    if (fs.length > 30) throw new Error('Son demasiadas fotos (máximo 30).');
    if (fs.length === 1 && fs[0].size > MAX) throw new Error('Ese archivo pesa más de 25 MB y <b>no se puede enviar</b>. Toma una foto más pequeña o sube el archivo a Drive y pega el enlace arriba.');
  };
  $('#fi', el).onchange = () => { const fs = [...$('#fi', el).files]; msg('');
    $('#fn', el).innerHTML = fs.length > 1 ? `📎 Elegiste <b>${fs.length} fotos</b>: ${fs.map((f) => esc(f.name)).join(', ')}` : fs[0] ? `📎 Elegiste: <b>${esc(fs[0].name)}</b> (${(fs[0].size / 1024 / 1024).toFixed(1)} MB)` : '';
    try { revisar(fs); } catch (err) { msg('⚠️ ' + err.message); } };
  $('#f', el).onsubmit = async (e) => { e.preventDefault(); const btn = $('.btn', el); if (!btn || btn.disabled) return; const label = btn.textContent; msg('');
    try {
      const body = $('#b', el).value.trim(), link = $('#l', el).value.trim(), fs = [...$('#fi', el).files];
      if (link && !isUrl(link)) throw new Error('El enlace debe empezar con http:// o https://');
      revisar(fs);
      let file = fs[0];
      if (!file && !link && !s?.file_path) throw new Error('Falta tu evidencia. Toca «Archivo o foto», elige tu foto o archivo y vuelve a presionar el botón azul.');
      btn.disabled = true;
      if (fs.length > 1) {
        file = await fotosAPdf(fs, `fotos-${fs.length}.pdf`, (i, n) => { btn.textContent = `Juntando foto ${i} de ${n}…`; });
        if (file.size > MAX) throw new Error('Tus fotos juntas pesan más de 25 MB. Manda menos fotos.');
      }
      let file_path = s?.file_path ?? null;
      if (file) { btn.textContent = 'Subiendo archivo… no cierres la página'; file_path = await uploadFile('submissions', `${profile.id}/${a.id}/${Date.now()}-${safeName(file.name)}`, file); }
      btn.textContent = 'Enviando…';
      const row = { assignment_id: a.id, student_id: profile.id, body, link_url: link || null, file_path, submitted_at: new Date().toISOString() };
      // feedback: null porque la base no deja al alumno actualizar si su profe le dejó un comentario sin calificación.
      const { error } = s ? await sb.from('submissions').update({ ...row, feedback: null }).eq('id', s.id) : await sb.from('submissions').insert(row);
      if (error) throw error;
      logEvent('submit', null, null, { title: a.title });
      toast(fs.length > 1 ? `Entrega enviada con tus ${fs.length} fotos ✔` : file ? 'Entrega enviada con tu archivo ✔' : 'Entrega enviada ✔', 'ok'); tareaDetalle(el, profile, id);
    } catch (err) {
      msg(`❌ <b>No se envió.</b> ${esc(err.message || String(err))}`);
      btn.disabled = false; btn.textContent = label;
    }
  };
}

async function notas(el, { profile }) {
  const [{ data: units }, { data: asg }, { data: subs }] = await Promise.all([
    sb.from('units').select('*').order('ord'),
    sb.from('assignments').select('*').order('due_at'),
    sb.from('submissions').select('*').eq('student_id', profile.id),
  ]);
  const g = computeGrades(units, asg, subs); const sm = new Map(subs.map((s) => [s.assignment_id, s]));
  el.innerHTML = `<div class="head"><h1>Mis calificaciones</h1></div>
  <div class="card"><div class="stat" style="border:0;padding:0"><b>${fmtNum(g.total)} <small class="muted" style="font-size:1rem">/ 100</small></b><span>Puntos acumulados (las evaluaciones pendientes cuentan 0 hasta calificarse)</span></div><div class="bar" style="margin-top:10px"><i style="width:${Math.min(100, g.total)}%"></i></div></div>
  ${units.map((u) => { const p = g.perUnit[u.id]; const aes = asg.filter((a) => a.unit_id === u.id && a.is_ae); const others = asg.filter((a) => a.unit_id === u.id && !a.is_ae);
    return `<div class="card"><div class="head" style="margin:0 0 8px"><h3 style="margin:0;flex:1"><span class="code">${esc(u.code)}</span> ${esc(u.title)}</h3><span class="badge brand">${fmtNum(p.pts)} / ${u.weight}</span></div>
    ${[...aes, ...others].map((a) => { const s = sm.get(a.id); return `<div class="item" style="margin-top:6px"><div class="grow"><div class="t">${esc(a.title)}</div><div class="muted small">${a.is_ae ? 'Actividad de evaluación' : 'Práctica (no pondera)'}</div></div>${s ? gradeBadge(s.score, a) : '<span class="badge">Sin entregar</span>'}</div>`; }).join('') || '<div class="muted small">Sin actividades todavía.</div>'}</div>`; }).join('')}`;
}

export const studentRoutes = {
  inicio: { title: 'Inicio', icon: '🏠', nav: true, render: inicio },
  material: { title: 'Material', icon: '📚', nav: true, render: material },
  tareas: { title: 'Tareas', icon: '✅', nav: true, render: tareas },
  notas: { title: 'Notas', icon: '📊', nav: true, render: notas },
  datos: { title: 'Ciencia de Datos', icon: '🎲', nav: true, render: datosView },
  ediems: { title: 'EDIEMS', icon: '🎯', nav: true, render: ediemsView },
  modulo: { title: 'Módulo', icon: '🎓', nav: false, render: moduloView },
  cronograma: { title: 'Cronograma', icon: '🗓️', nav: true, render: calendarView },
  perfil: { title: 'Perfil', icon: '👤', nav: true, render: profileView },
};
