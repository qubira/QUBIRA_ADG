/* ============================================================
   Cronograma de un documento: las metas o programaciones con fecha que trae
   (plan: actividades, fechas clave, calendario; informe: acciones; memorando:
   disposiciones; acta: acuerdos) se agendan en el Calendario de QUBIRA a nombre
   de uno o varios responsables, que reciben el aviso en la campana.
   API: /documentos/:codigo/cronograma
   ============================================================ */
import { api } from '../api.js';
import { toast, showModal, closeModal, icon, spinner } from '../utils.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = iso => (iso ? iso.split('-').reverse().join('/') : '—');
const hoyIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/* Estados en los que el documento ya se puede llevar al calendario */
export const PLAN_PROGRAMABLE = ['APROBADO', 'VIGENTE', 'EMITIDA', 'ACEPTADA', 'ARCHIVADO'];
const GRANDE = 15; // secciones más largas (p. ej. el calendario de publicaciones) empiezan plegadas y sin marcar

let _info = null;
let _resp = {}; // "tabla:idx" → [ids de responsables]
let _areas = {}; // "tabla:idx" → [siglas de las áreas a las que se deriva]

export async function abrirCronograma(codigo) {
  showModal(`${icon('event_note', 20)} Cronograma`, spinner(), '2xl');
  try {
    _info = await api.get(`/documentos/${encodeURIComponent(codigo)}/cronograma`);
  } catch (e) {
    const b = document.getElementById('modal-body');
    if (b) b.innerHTML = `<p class="text-sm text-red-600">${esc(e.message)}</p>`;
    return;
  }
  _resp = {}; _areas = {};
  pintar();
}

const persona = id => _info.personas.find(p => p.id === id) || { nombre: `#${id}` };
const nombre = id => persona(id).nombre;
const areaChips = clave => (_areas[clave] || []).map(a =>
  `<span class="inline-flex items-center gap-1 rounded-md bg-amber-50 border border-amber-300 py-0.5 pl-2 pr-1 text-xs font-bold tracking-wide text-amber-800">${icon('apartment', 12)}${esc(a)}` +
  (_info.puede_programar ? `<button type="button" data-quitar-area="${esc(a)}" class="rounded p-0.5 hover:bg-amber-100" aria-label="Quitar ${esc(a)}">${icon('close', 12)}</button>` : '') + '</span>').join('');
const opcionesArea = (excluir = []) => '<option value="">＋ Derivar a área</option>' + (_info.areas || []).filter(a => !excluir.includes(a)).map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
const chipsHtml = clave => (_resp[clave] || []).map(id =>
  `<span class="inline-flex items-center gap-1 rounded-full bg-primary-50 border border-primary-200 py-0.5 pl-2 pr-1 text-xs font-medium text-primary-800">${icon('person', 12)}${esc(nombre(id))}${persona(id).area ? `<span class="text-primary-500 font-normal">· ${esc(persona(id).area)}</span>` : ''}` +
  (_info.puede_programar ? `<button type="button" data-quitar="${id}" class="rounded-full p-0.5 hover:bg-primary-100" aria-label="Quitar a ${esc(nombre(id))}">${icon('close', 12)}</button>` : '') + '</span>').join('');
const opcionesAgregar = (excluir = []) => '<option value="">＋ Agregar responsable</option>' + _info.personas.filter(p => !excluir.includes(p.id))
  .map(p => `<option value="${p.id}">${esc(p.nombre)}${p.area ? ' · ' + esc(p.area) : ''}</option>`).join('');

function filaHtml(s, m) {
  const clave = `${s.tabla}:${m.idx}`;
  const prog = (m.programado || []).find(p => p.tipo === 'fin');
  if (!_resp[clave]) _resp[clave] = (prog ? prog.responsables : m.responsables_sugeridos || []).slice();
  if (!_areas[clave]) _areas[clave] = (prog ? prog.areas || [] : m.areas_sugeridas || []).slice();
  const fecha = (prog && prog.fecha) || m.fin || m.inicio || '';
  const hoy = hoyIso();
  const pasada = fecha && fecha < hoy;
  const marcar = !prog && !pasada && !!fecha && (s.publicaciones || s.metas.length <= GRANDE);
  return `
    <tr class="border-b border-gray-100 align-top" data-clave="${esc(clave)}" data-tabla="${esc(s.tabla)}" data-idx="${m.idx}">
      <td class="py-3 pr-2"><input type="checkbox" class="crono-sel h-4 w-4 accent-primary-600" ${marcar ? 'checked' : ''} aria-label="Programar ${esc(m.titulo)}"></td>
      <td class="py-3 pr-3 min-w-[16rem]">
        <div class="flex items-center gap-2 flex-wrap">
          ${m.etiqueta ? `<span class="rounded-md bg-gray-100 px-1.5 py-0.5 text-[11px] font-bold text-gray-600">${esc(m.etiqueta)}</span>` : ''}
          ${m.linea ? `<span class="rounded-md bg-pink-50 border border-pink-200 px-1.5 py-0.5 text-[11px] font-semibold text-pink-700">${esc(m.linea)}</span>` : ''}
          <span class="font-medium text-gray-900">${esc(m.titulo)}</span>
          ${prog ? `<span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">${icon('event_available', 12)} Programada ${fmt(prog.fecha)} ${esc(prog.hora)}</span>` : ''}
          ${pasada && !prog ? '<span class="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">Fecha pasada</span>' : ''}
          ${!fecha && m.plazo_texto ? `<span class="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 border border-amber-200" title="El documento no trae una fecha exacta">Plazo: ${esc(m.plazo_texto)}</span>` : ''}
        </div>
        ${m.criterio ? `<p class="mt-1 text-xs text-gray-500">${esc(m.criterio)}</p>` : ''}
        ${m.inicio || m.responsable_area ? `<p class="mt-0.5 text-xs text-gray-400">${m.inicio ? `Periodo: ${fmt(m.inicio)} al ${fmt(m.fin)}` : ''}${m.inicio && m.responsable_area ? ' · ' : ''}${m.responsable_area ? `En el documento: ${esc(m.responsable_area)}` : ''}</p>` : ''}
      </td>
      <td class="py-3 pr-2"><input type="date" class="crono-fecha input text-sm w-[9.5rem]" value="${esc(fecha)}" aria-label="Fecha de ${esc(m.titulo)}"></td>
      <td class="py-3 pr-2"><input type="time" class="crono-hora input text-sm w-[6.5rem]" value="${esc((prog && prog.hora) || m.hora || '09:00')}" aria-label="Hora"></td>
      <td class="py-3 pr-2 min-w-[9rem]">
        <div class="crono-areas flex flex-wrap gap-1 mb-1">${areaChips(clave)}</div>
        ${_info.puede_programar ? `<select class="crono-add-area input text-xs py-1 w-full" aria-label="Derivar a un área">${opcionesArea(_areas[clave])}</select>` : ''}
      </td>
      <td class="py-3 min-w-[15rem]">
        <div class="crono-chips flex flex-wrap gap-1 mb-1">${chipsHtml(clave)}</div>
        ${_info.puede_programar ? `<select class="crono-add input text-xs py-1 w-full" aria-label="Agregar responsable">${opcionesAgregar(_resp[clave])}</select>` : ''}
      </td>
    </tr>`;
}

function seccionHtml(s, i) {
  const grande = s.metas.length > GRANDE && !s.publicaciones;
  const hoy = hoyIso();
  const nProg = s.metas.filter(m => (m.programado || []).some(p => p.tipo === 'fin')).length;
  const nPas = s.metas.filter(m => !(m.programado || []).length && (m.fin || m.inicio) && (m.fin || m.inicio) < hoy).length;
  const nPend = s.metas.length - nProg - nPas;
  return `
    <details class="crono-sec rounded-xl border border-gray-200" data-tabla="${esc(s.tabla)}" ${grande ? '' : 'open'}>
      <summary class="flex cursor-pointer flex-wrap items-center gap-x-3 gap-y-2 px-4 py-3 select-none">
        <span class="font-semibold text-gray-900">${esc(s.titulo)}</span>
        <span class="rounded-full bg-gray-100 px-2 py-0.5 text-xs font-semibold text-gray-600">${s.metas.length}</span>
        <span class="crono-cuenta text-xs text-gray-500"></span>
        ${grande ? '<span class="text-xs text-gray-400">Ábrela para elegir qué programar</span>' : ''}
      </summary>
      <div class="border-t border-gray-100 px-4 pb-2">
        ${s.publicaciones ? `<div class="my-3 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-pink-200 bg-pink-50 px-3 py-2.5 text-sm text-pink-900">
          <p>${icon('campaign', 16)} <b>Calendario de publicaciones:</b> cada publicación se agenda <b>en su día y hora</b> (15 min) en el calendario de <b>OCM</b>, con el texto en pantalla, el guion y los hashtags.<br><span class="text-pink-700">${nPend} por agendar · ${nProg} ya agendadas · ${nPas} con fecha pasada</span></p>
          ${_info.puede_programar && nPend ? `<button type="button" class="btn-primary text-sm" data-pub-todas>${icon('event_available', 16)} Marcar las ${nPend} por agendar</button>` : ''}
        </div>` : ''}
        ${_info.puede_programar ? `<div class="flex flex-wrap items-center gap-3 py-2 text-sm">
          <label class="inline-flex items-center gap-2"><input type="checkbox" class="crono-todas h-4 w-4 accent-primary-600"> Marcar todas</label>
          <span class="text-gray-300">|</span>
          <span class="text-gray-600">A todas las marcadas:</span>
          <select class="crono-area-todas input text-xs py-1 w-40" aria-label="Derivar todas las marcadas a un área">${opcionesArea()}</select>
          <select class="crono-add-todas input text-xs py-1 w-56" aria-label="Agregar un responsable a todas las marcadas">${opcionesAgregar()}</select>
        </div>` : ''}
        <div class="overflow-x-auto">
          <table class="w-full text-sm">
            <thead><tr class="border-b border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
              <th class="py-2 pr-2 w-6"></th><th class="py-2 pr-3">${s.publicaciones ? 'Publicación' : i === 0 ? 'Meta' : 'Detalle'}</th><th class="py-2 pr-2">Fecha</th><th class="py-2 pr-2">Hora</th><th class="py-2 pr-2">Derivado a</th><th class="py-2">Responsables</th>
            </tr></thead>
            <tbody>${s.metas.map(m => filaHtml(s, m)).join('')}</tbody>
          </table>
        </div>
      </div>
    </details>`;
}

function pintar() {
  const body = document.getElementById('modal-body');
  if (!body) return;
  const secs = _info.secciones || [];
  if (!secs.length) {
    body.innerHTML = `<div class="py-6 text-center text-sm text-gray-600">${icon('event_busy', 28)}<p class="mt-2">Este documento no tiene metas ni programaciones con fecha (actividades, acciones, acuerdos, disposiciones o calendario).</p></div>`;
    return;
  }
  body.innerHTML = `
    <div class="space-y-4">
      <div class="rounded-xl border border-primary-100 bg-primary-50/60 px-4 py-3 text-sm text-gray-700">
        <p class="font-semibold text-gray-900">${esc(_info.codigo)} · ${esc(_info.titulo)}</p>
        <p class="mt-1">Marca lo que quieres llevar al <b>Calendario</b>. Cada meta se <b>deriva a una o varias áreas</b>, a <b>personas responsables</b> o a ambas: queda en el calendario del área y de cada persona, y les llega un aviso en la campana. Si ya estaba programada, se reemplaza.</p>
      </div>
      ${_info.puede_programar ? '' : '<p class="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">Solo ADG, GG o quien creó el documento puede programar su cronograma. Aquí ves lo que ya está programado.</p>'}
      ${secs.map(seccionHtml).join('')}
      <label class="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" id="crono-inicio" class="h-4 w-4 accent-primary-600"> Agendar también el día de inicio de las metas que lo tienen (si es futuro)</label>
      <p id="crono-msg" class="text-sm" role="status"></p>
      <div class="sticky bottom-0 -mx-6 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 bg-white px-6 pt-3 pb-1">
        <span id="crono-total" class="text-sm text-gray-600"></span>
        <div class="flex gap-2">
          <button type="button" class="btn-secondary" id="crono-cerrar">Cerrar</button>
          ${_info.puede_programar ? `<button type="button" class="btn-primary" id="crono-guardar">${icon('send', 16)} Programar y avisar</button>` : ''}
        </div>
      </div>
    </div>`;
  conectar(body);
}

function conectar(body) {
  body.querySelector('#crono-cerrar').addEventListener('click', closeModal);
  const contar = () => {
    let total = 0;
    body.querySelectorAll('.crono-sec').forEach(sec => {
      const sels = [...sec.querySelectorAll('.crono-sel')], n = sels.filter(x => x.checked).length;
      total += n;
      sec.querySelector('.crono-cuenta').textContent = n ? `${n} marcada${n === 1 ? '' : 's'}` : '';
      const t = sec.querySelector('.crono-todas');
      if (t) { t.checked = n === sels.length; t.indeterminate = n > 0 && n < sels.length; }
    });
    const tot = body.querySelector('#crono-total');
    tot.textContent = total ? `${total} para programar` : 'Nada marcado';
  };
  const repintarChips = tr => {
    const clave = tr.dataset.clave;
    tr.querySelector('.crono-chips').innerHTML = chipsHtml(clave);
    tr.querySelector('.crono-areas').innerHTML = areaChips(clave);
    const addA = tr.querySelector('.crono-add-area');
    if (addA) addA.innerHTML = opcionesArea(_areas[clave]);
    const add = tr.querySelector('.crono-add');
    if (add) add.innerHTML = opcionesAgregar(_resp[clave]);
  };
  if (!_info.puede_programar) { body.querySelectorAll('input,select').forEach(x => { if (x.type !== 'checkbox' || x.id !== 'crono-inicio') x.disabled = true; }); contar(); return; }

  body.addEventListener('change', e => {
    const t = e.target;
    if (t.classList.contains('crono-sel')) contar();
    if (t.classList.contains('crono-todas')) { t.closest('.crono-sec').querySelectorAll('.crono-sel').forEach(x => { x.checked = t.checked; }); contar(); }
    if (t.classList.contains('crono-add') && t.value) {
      const tr = t.closest('tr'), lista = _resp[tr.dataset.clave];
      if (!lista.includes(Number(t.value))) lista.push(Number(t.value));
      repintarChips(tr); tr.querySelector('.crono-sel').checked = true; contar();
    }
    if (t.classList.contains('crono-add-area') && t.value) {
      const tr = t.closest('tr'), lista = _areas[tr.dataset.clave];
      if (!lista.includes(t.value)) lista.push(t.value);
      repintarChips(tr); tr.querySelector('.crono-sel').checked = true; contar();
    }
    if (t.classList.contains('crono-area-todas') && t.value) {
      const a = t.value, sec = t.closest('.crono-sec');
      const marcadas = [...sec.querySelectorAll('tbody tr')].filter(tr => tr.querySelector('.crono-sel').checked);
      if (!marcadas.length) { toast('Primero marca las filas a las que quieres derivarlas', 'error'); t.value = ''; return; }
      marcadas.forEach(tr => { const l = _areas[tr.dataset.clave]; if (!l.includes(a)) l.push(a); repintarChips(tr); });
      t.value = '';
    }
    if (t.classList.contains('crono-add-todas') && t.value) {
      const id = Number(t.value), sec = t.closest('.crono-sec');
      const marcadas = [...sec.querySelectorAll('tbody tr')].filter(tr => tr.querySelector('.crono-sel').checked);
      if (!marcadas.length) { toast('Primero marca las filas a las que quieres asignarlo', 'error'); t.value = ''; return; }
      marcadas.forEach(tr => { const l = _resp[tr.dataset.clave]; if (!l.includes(id)) l.push(id); repintarChips(tr); });
      t.value = '';
    }
  });
  body.addEventListener('click', e => {
    const pt = e.target.closest('[data-pub-todas]');
    if (pt) {
      const sec = pt.closest('.crono-sec'), hoy = hoyIso();
      sec.querySelectorAll('tbody tr').forEach(tr => {
        const s = _info.secciones.find(x => x.tabla === tr.dataset.tabla), m = s.metas.find(x => x.idx === Number(tr.dataset.idx));
        const f = tr.querySelector('.crono-fecha').value;
        const ok = !(m.programado || []).some(p => p.tipo === 'fin') && f && f >= hoy;
        tr.querySelector('.crono-sel').checked = ok;
        if (ok && !(_areas[tr.dataset.clave] || []).length && !(_resp[tr.dataset.clave] || []).length) { const o = (_info.areas || []).find(a => a === 'OCM'); if (o) { _areas[tr.dataset.clave] = [o]; repintarChips(tr); } }
      });
      contar(); return;
    }
    const qa = e.target.closest('[data-quitar-area]');
    if (qa) {
      e.preventDefault();
      const tr = qa.closest('tr');
      _areas[tr.dataset.clave] = _areas[tr.dataset.clave].filter(a => a !== qa.dataset.quitarArea);
      repintarChips(tr); return;
    }
    const q = e.target.closest('[data-quitar]');
    if (!q) return;
    e.preventDefault();
    const tr = q.closest('tr');
    _resp[tr.dataset.clave] = _resp[tr.dataset.clave].filter(id => id !== Number(q.dataset.quitar));
    repintarChips(tr);
  });
  contar();

  const btn = body.querySelector('#crono-guardar');
  btn.addEventListener('click', async () => {
    const msg = body.querySelector('#crono-msg');
    msg.className = 'text-sm text-red-600'; msg.textContent = '';
    const conInicio = body.querySelector('#crono-inicio').checked;
    const hoy = hoyIso();
    const items = [];
    for (const tr of body.querySelectorAll('tbody tr')) {
      if (!tr.querySelector('.crono-sel').checked) continue;
      const s = _info.secciones.find(x => x.tabla === tr.dataset.tabla);
      const m = s.metas.find(x => x.idx === Number(tr.dataset.idx));
      const fecha = tr.querySelector('.crono-fecha').value, hora = tr.querySelector('.crono-hora').value || '09:00';
      const responsables = _resp[tr.dataset.clave] || [], areas = _areas[tr.dataset.clave] || [];
      const abrir = el => { tr.closest('details').open = true; el.focus(); };
      if (!fecha) { msg.textContent = `Pon la fecha de «${m.titulo.slice(0, 60)}».`; abrir(tr.querySelector('.crono-fecha')); return; }
      if (!responsables.length && !areas.length) { msg.textContent = `Deriva «${m.titulo.slice(0, 60)}» a un área o a una persona.`; abrir(tr.querySelector('.crono-add-area')); return; }
      items.push({ tabla: s.tabla, idx: m.idx, tipo: 'fin', fecha, hora, responsables, areas });
      if (conInicio && m.inicio && m.inicio >= hoy && m.inicio !== fecha) items.push({ tabla: s.tabla, idx: m.idx, tipo: 'inicio', fecha: m.inicio, hora, responsables, areas });
    }
    if (!items.length) { msg.textContent = 'Marca al menos una meta.'; return; }
    btn.disabled = true; btn.innerHTML = `${icon('hourglass_top', 16)} Programando…`;
    try {
      const r = await api.post(`/documentos/${encodeURIComponent(_info.codigo)}/cronograma`, { items });
      toast(`${r.programadas} ${r.programadas === 1 ? 'evento quedó' : 'eventos quedaron'} en el Calendario · se avisó a ${r.personas} ${r.personas === 1 ? 'persona' : 'personas'}`);
      _info = await api.get(`/documentos/${encodeURIComponent(_info.codigo)}/cronograma`);
      _resp = {}; _areas = {};
      pintar();
    } catch (e) {
      msg.textContent = e.message;
      btn.disabled = false; btn.innerHTML = `${icon('send', 16)} Programar y avisar`;
    }
  });
}
