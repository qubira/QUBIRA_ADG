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
const PILL_ADD = 'appearance-none cursor-pointer rounded-full border border-dashed border-gray-300 bg-white py-0.5 pl-2.5 pr-2.5 text-[11px] font-medium text-gray-500 hover:border-primary-400 hover:text-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-200';
const areaChips = clave => (_areas[clave] || []).map(a =>
  `<span class="inline-flex items-center gap-1 rounded-full bg-amber-50 ring-1 ring-inset ring-amber-200 py-0.5 pl-2 pr-1 text-[11px] font-bold tracking-wide text-amber-800">${icon('apartment', 12)}${esc(a)}` +
  (_info.puede_programar ? `<button type="button" data-quitar-area="${esc(a)}" class="rounded-full p-0.5 text-amber-500 hover:bg-amber-100 hover:text-amber-800" aria-label="Quitar ${esc(a)}">${icon('close', 11)}</button>` : '') + '</span>').join('');
const opcionesArea = (excluir = [], rotulo = '＋ Área') => `<option value="">${rotulo}</option>` + (_info.areas || []).filter(a => !excluir.includes(a)).map(a => `<option value="${esc(a)}">${esc(a)}</option>`).join('');
const iniciales = n => String(n || '?').split(/\s+/).filter(Boolean).slice(0, 2).map(x => x[0]).join('').toUpperCase();
const chipsHtml = clave => (_resp[clave] || []).map(id =>
  `<span class="inline-flex items-center gap-1.5 rounded-full bg-white ring-1 ring-inset ring-gray-200 py-0.5 pl-0.5 pr-1 text-[11px] font-medium text-gray-700" title="${esc(nombre(id))}${persona(id).area ? ' · ' + esc(persona(id).area) : ''}">` +
  `<span class="grid h-5 w-5 place-items-center rounded-full bg-primary-600 text-[9px] font-bold text-white">${esc(iniciales(nombre(id)))}</span>${esc(nombre(id).split(' ').slice(0, 2).join(' '))}${persona(id).area ? `<span class="text-gray-400">${esc(persona(id).area)}</span>` : ''}` +
  (_info.puede_programar ? `<button type="button" data-quitar="${id}" class="rounded-full p-0.5 text-gray-400 hover:bg-gray-100 hover:text-gray-700" aria-label="Quitar a ${esc(nombre(id))}">${icon('close', 11)}</button>` : '') + '</span>').join('');
const opcionesAgregar = (excluir = [], rotulo = '＋ Persona') => `<option value="">${rotulo}</option>` + _info.personas.filter(p => !excluir.includes(p.id))
  .map(p => `<option value="${p.id}">${esc(p.nombre)}${p.area ? ' · ' + esc(p.area) : ''}</option>`).join('');
const diaLargo = iso => { const t = new Date(iso + 'T12:00:00').toLocaleDateString('es-PE', { weekday: 'long', day: 'numeric', month: 'long' }); return t.charAt(0).toUpperCase() + t.slice(1); };

function filaHtml(s, m) {
  const clave = `${s.tabla}:${m.idx}`;
  const prog = (m.programado || []).find(p => p.tipo === 'fin');
  if (!_resp[clave]) _resp[clave] = (prog ? prog.responsables : m.responsables_sugeridos || []).slice();
  if (!_areas[clave]) _areas[clave] = (prog ? prog.areas || [] : m.areas_sugeridas || []).slice();
  const fecha = (prog && prog.fecha) || m.fin || m.inicio || '';
  const pasada = fecha && fecha < hoyIso();
  const marcar = !prog && !pasada && !!fecha && (s.publicaciones || s.metas.length <= GRANDE);
  const estado = prog
    ? `<span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">${icon('event_available', 12)} Agendada ${s.publicaciones ? '' : fmt(prog.fecha) + ' '}${esc(prog.hora)}</span>`
    : pasada ? '<span class="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">Fecha pasada</span>'
    : !fecha && m.plazo_texto ? `<span class="rounded-full bg-amber-50 px-2 py-0.5 text-[11px] font-semibold text-amber-700 ring-1 ring-inset ring-amber-200" title="El documento no trae una fecha exacta">Plazo: ${esc(m.plazo_texto)}</span>`
    : '<span class="rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-semibold text-sky-700 ring-1 ring-inset ring-sky-200">Por agendar</span>';
  const fondo = prog ? 'bg-emerald-50/30' : pasada ? 'opacity-60' : '';
  return `
    <tr class="crono-fila group border-b border-gray-100 last:border-0 align-top transition-colors hover:bg-gray-50/70 ${fondo}" data-clave="${esc(clave)}" data-tabla="${esc(s.tabla)}" data-idx="${m.idx}">
      <td class="py-3 pl-3 pr-2 w-8 ${prog ? 'border-l-[3px] border-emerald-400' : 'border-l-[3px] border-transparent'}"><input type="checkbox" class="crono-sel mt-0.5 h-4 w-4 rounded accent-primary-600" ${marcar ? 'checked' : ''} aria-label="Programar ${esc(m.titulo)}"></td>
      <td class="py-3 pr-4">
        <div class="flex flex-wrap items-center gap-1.5">
          ${m.etiqueta ? `<span class="rounded bg-gray-900/5 px-1.5 py-0.5 font-mono text-[10.5px] font-bold text-gray-600">${esc(m.etiqueta)}</span>` : ''}
          ${m.linea ? `<span class="rounded bg-pink-50 px-1.5 py-0.5 text-[10.5px] font-semibold uppercase tracking-wide text-pink-700">${esc(m.linea)}</span>` : ''}
          ${estado}
        </div>
        <p class="mt-1 font-medium leading-snug text-gray-900">${esc(m.titulo)}</p>
        ${m.criterio ? `<p class="mt-0.5 text-xs leading-snug text-gray-500">${esc(m.criterio)}</p>` : ''}
        ${m.inicio || m.responsable_area ? `<p class="mt-0.5 text-[11px] text-gray-400">${m.inicio ? `${fmt(m.inicio)} → ${fmt(m.fin)}` : ''}${m.inicio && m.responsable_area ? ' · ' : ''}${m.responsable_area ? `Documento: ${esc(m.responsable_area)}` : ''}</p>` : ''}
      </td>
      <td class="py-3 pr-3 whitespace-nowrap">
        <div class="inline-flex items-center overflow-hidden rounded-lg ring-1 ring-inset ring-gray-200 bg-white focus-within:ring-2 focus-within:ring-primary-300">
          <input type="date" class="crono-fecha border-0 bg-transparent py-1.5 pl-2 pr-1 text-[13px] focus:outline-none focus:ring-0 ${s.publicaciones ? 'sr-only' : 'w-[8.6rem]'}" value="${esc(fecha)}" aria-label="Fecha de ${esc(m.titulo)}">
          ${s.publicaciones ? '' : '<span class="h-5 w-px bg-gray-200"></span>'}
          <input type="time" class="crono-hora border-0 bg-transparent py-1.5 pl-2 pr-1 text-[13px] font-semibold text-gray-800 focus:outline-none focus:ring-0 w-[5.8rem]" value="${esc((prog && prog.hora) || m.hora || '09:00')}" aria-label="Hora">
        </div>
      </td>
      <td class="py-3 pr-3">
        <div class="flex flex-wrap items-center gap-1"><span class="crono-areas contents">${areaChips(clave)}</span>
          ${_info.puede_programar ? `<select class="crono-add-area ${PILL_ADD}" aria-label="Derivar a un área">${opcionesArea(_areas[clave])}</select>` : ''}</div>
      </td>
      <td class="py-3 pr-3">
        <div class="flex flex-wrap items-center gap-1"><span class="crono-chips contents">${chipsHtml(clave)}</span>
          ${_info.puede_programar ? `<select class="crono-add ${PILL_ADD}" aria-label="Agregar responsable">${opcionesAgregar(_resp[clave])}</select>` : ''}</div>
      </td>
    </tr>`;
}

function cuerpoPublicaciones(s) {
  const hoy = hoyIso();
  const dias = {};
  s.metas.forEach(m => { const f = ((m.programado || []).find(p => p.tipo === 'fin') || {}).fecha || m.fin || m.inicio || 'sin-fecha'; (dias[f] = dias[f] || []).push(m); });
  return Object.keys(dias).sort().map(f => {
    const ms = dias[f], pasado = f !== 'sin-fecha' && f < hoy, nAg = ms.filter(m => (m.programado || []).length).length;
    return `<tbody class="${pasado ? 'crono-pasado hidden' : ''}">
      <tr class="bg-gray-50/80"><td colspan="5" class="px-3 py-1.5">
        <div class="flex items-center gap-2 text-xs">
          <span class="font-semibold text-gray-800">${f === 'sin-fecha' ? 'Sin fecha' : esc(diaLargo(f))}</span>
          ${f === hoy ? '<span class="rounded-full bg-primary-600 px-1.5 py-px text-[10px] font-bold text-white">HOY</span>' : ''}
          <span class="text-gray-400">${ms.length} publicaci${ms.length === 1 ? 'ón' : 'ones'}</span>
          ${nAg === ms.length ? `<span class="ml-auto inline-flex items-center gap-1 text-emerald-600">${icon('check_circle', 13)} Todo agendado</span>` : nAg ? `<span class="ml-auto text-gray-500">${nAg}/${ms.length} agendadas</span>` : ''}
        </div></td></tr>
      ${ms.map(m => filaHtml(s, m)).join('')}
    </tbody>`;
  }).join('');
}

function seccionHtml(s, i) {
  const grande = s.metas.length > GRANDE && !s.publicaciones;
  const hoy = hoyIso();
  const nProg = s.metas.filter(m => (m.programado || []).some(p => p.tipo === 'fin')).length;
  const nPas = s.metas.filter(m => !(m.programado || []).length && (m.fin || m.inicio) && (m.fin || m.inicio) < hoy).length;
  const nPend = s.metas.length - nProg - nPas;
  const pct = s.metas.length ? Math.round(nProg / s.metas.length * 100) : 0;
  const ico = s.publicaciones ? 'campaign' : i === 0 ? 'flag' : 'event';
  return `
    <details class="crono-sec group/sec overflow-hidden rounded-2xl bg-white ring-1 ring-gray-200 shadow-sm" data-tabla="${esc(s.tabla)}" ${grande ? '' : 'open'}>
      <summary class="flex cursor-pointer list-none items-center gap-3 px-4 py-3 select-none hover:bg-gray-50 [&::-webkit-details-marker]:hidden">
        <span class="grid h-9 w-9 shrink-0 place-items-center rounded-xl ${s.publicaciones ? 'bg-pink-50 text-pink-600' : 'bg-primary-50 text-primary-600'}">${icon(ico, 18)}</span>
        <div class="min-w-0 flex-1">
          <div class="flex flex-wrap items-center gap-2">
            <span class="font-semibold text-gray-900">${esc(s.titulo)}</span>
            <span class="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-600">${s.metas.length}</span>
            <span class="crono-cuenta rounded-full bg-primary-50 px-2 py-0.5 text-[11px] font-semibold text-primary-700 empty:hidden"></span>
          </div>
          <div class="mt-1.5 flex items-center gap-2">
            <div class="h-1.5 w-40 overflow-hidden rounded-full bg-gray-100"><div class="h-full rounded-full bg-emerald-500" style="width:${pct}%"></div></div>
            <span class="text-[11px] text-gray-500">${nProg} agendada${nProg === 1 ? '' : 's'}${nPend ? ` · ${nPend} por agendar` : ''}${nPas ? ` · ${nPas} pasada${nPas === 1 ? '' : 's'}` : ''}</span>
          </div>
        </div>
        <span class="text-gray-400 transition-transform group-open/sec:rotate-180">${icon('expand_more', 20)}</span>
      </summary>
      <div class="border-t border-gray-100">
        ${s.publicaciones ? `<div class="flex flex-wrap items-center gap-3 bg-gradient-to-r from-pink-50 to-white px-4 py-2.5 text-xs text-pink-900">
          <span class="flex-1 min-w-[16rem]">Cada publicación va <b>en su día y hora</b> (15 min) al calendario de <b>OCM</b>, con el texto en pantalla, el guion y los hashtags.</span>
          ${nPas ? `<button type="button" class="rounded-full px-2.5 py-1 font-medium text-pink-700 ring-1 ring-inset ring-pink-200 hover:bg-pink-100" data-ver-pasados>Ver días pasados</button>` : ''}
          ${_info.puede_programar && nPend ? `<button type="button" class="btn-primary !py-1.5 text-xs" data-pub-todas>${icon('event_available', 15)} Marcar las ${nPend} por agendar</button>` : ''}
        </div>` : ''}
        ${_info.puede_programar ? `<div class="flex flex-wrap items-center gap-2 border-b border-gray-100 px-4 py-2 text-xs text-gray-600">
          <label class="inline-flex cursor-pointer items-center gap-2 font-medium"><input type="checkbox" class="crono-todas h-4 w-4 rounded accent-primary-600"> Marcar todas</label>
          <span class="mx-1 h-4 w-px bg-gray-200"></span>
          <span>A las marcadas:</span>
          <select class="crono-area-todas ${PILL_ADD}" aria-label="Derivar todas las marcadas a un área">${opcionesArea([], '＋ Derivar a área')}</select>
          <select class="crono-add-todas ${PILL_ADD}" aria-label="Agregar un responsable a todas las marcadas">${opcionesAgregar([], '＋ Agregar responsable')}</select>
        </div>` : ''}
        <div class="${s.publicaciones ? 'max-h-[28rem] overflow-y-auto' : ''} overflow-x-auto">
          <table class="w-full min-w-[56rem] text-sm">
            <thead class="${s.publicaciones ? 'sticky top-0 z-10' : ''} bg-white"><tr class="border-b border-gray-200 text-left text-[10.5px] font-semibold uppercase tracking-wider text-gray-400">
              <th class="py-2 pl-3 pr-2 w-8"></th><th class="py-2 pr-4">${s.publicaciones ? 'Publicación' : i === 0 ? 'Meta' : 'Detalle'}</th><th class="py-2 pr-3 w-40">${s.publicaciones ? 'Hora' : 'Fecha y hora'}</th><th class="py-2 pr-3 w-44">Derivado a</th><th class="py-2 pr-3 w-64">Responsables</th>
            </tr></thead>
            ${s.publicaciones ? cuerpoPublicaciones(s) : `<tbody>${s.metas.map(m => filaHtml(s, m)).join('')}</tbody>`}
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
  const todas = secs.flatMap(s => s.metas);
  const nAg = todas.filter(m => (m.programado || []).some(p => p.tipo === 'fin')).length;
  const stat = (n, l, c) => `<div class="rounded-xl bg-white/70 px-3 py-2 ring-1 ring-inset ring-gray-200"><div class="text-lg font-bold ${c}">${n}</div><div class="text-[11px] text-gray-500">${l}</div></div>`;
  body.innerHTML = `
    <div class="space-y-4">
      <div class="flex flex-wrap items-center gap-4 rounded-2xl bg-gradient-to-br from-primary-50 via-white to-pink-50 px-4 py-3 ring-1 ring-primary-100">
        <div class="min-w-[16rem] flex-1">
          <p class="font-mono text-[11px] font-bold text-primary-700">${esc(_info.codigo)}</p>
          <p class="font-semibold leading-snug text-gray-900">${esc(_info.titulo)}</p>
          <p class="mt-1 text-xs text-gray-600">Marca lo que quieres llevar al <b>Calendario</b> y derívalo a <b>áreas</b>, <b>personas</b> o ambas. Les llega un aviso en la campana; si ya estaba agendado, se reemplaza.</p>
        </div>
        <div class="grid grid-cols-3 gap-2 text-center">${stat(todas.length, 'en el documento', 'text-gray-900')}${stat(nAg, 'agendadas', 'text-emerald-600')}${stat(secs.length, secs.length === 1 ? 'sección' : 'secciones', 'text-primary-700')}</div>
      </div>
      ${_info.puede_programar ? '' : '<p class="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">Solo ADG, GG o quien creó el documento puede programar su cronograma. Aquí ves lo que ya está programado.</p>'}
      ${secs.map(seccionHtml).join('')}
      <label class="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" id="crono-inicio" class="h-4 w-4 rounded accent-primary-600"> Agendar también el día de inicio de las metas que lo tienen (si es futuro)</label>
      <p id="crono-msg" class="text-sm" role="status"></p>
      <div class="sticky bottom-0 -mx-6 flex flex-wrap items-center justify-between gap-2 border-t border-gray-100 bg-white/95 px-6 pt-3 pb-1 backdrop-blur">
        <span id="crono-total" class="text-sm font-medium text-gray-600"></span>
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
      const tr = t.closest('tr[data-clave]'), lista = _resp[tr.dataset.clave];
      if (!lista.includes(Number(t.value))) lista.push(Number(t.value));
      repintarChips(tr); tr.querySelector('.crono-sel').checked = true; contar();
    }
    if (t.classList.contains('crono-add-area') && t.value) {
      const tr = t.closest('tr[data-clave]'), lista = _areas[tr.dataset.clave];
      if (!lista.includes(t.value)) lista.push(t.value);
      repintarChips(tr); tr.querySelector('.crono-sel').checked = true; contar();
    }
    if (t.classList.contains('crono-area-todas') && t.value) {
      const a = t.value, sec = t.closest('.crono-sec');
      const marcadas = [...sec.querySelectorAll('tr[data-clave]')].filter(tr => tr.querySelector('.crono-sel').checked);
      if (!marcadas.length) { toast('Primero marca las filas a las que quieres derivarlas', 'error'); t.value = ''; return; }
      marcadas.forEach(tr => { const l = _areas[tr.dataset.clave]; if (!l.includes(a)) l.push(a); repintarChips(tr); });
      t.value = '';
    }
    if (t.classList.contains('crono-add-todas') && t.value) {
      const id = Number(t.value), sec = t.closest('.crono-sec');
      const marcadas = [...sec.querySelectorAll('tr[data-clave]')].filter(tr => tr.querySelector('.crono-sel').checked);
      if (!marcadas.length) { toast('Primero marca las filas a las que quieres asignarlo', 'error'); t.value = ''; return; }
      marcadas.forEach(tr => { const l = _resp[tr.dataset.clave]; if (!l.includes(id)) l.push(id); repintarChips(tr); });
      t.value = '';
    }
  });
  body.addEventListener('click', e => {
    const vp = e.target.closest('[data-ver-pasados]');
    if (vp) { const ocultos = vp.closest('.crono-sec').querySelectorAll('tbody.crono-pasado'); const ver = [...ocultos].some(t => t.classList.contains('hidden')); ocultos.forEach(t => t.classList.toggle('hidden', !ver)); vp.textContent = ver ? 'Ocultar días pasados' : 'Ver días pasados'; return; }
    const pt = e.target.closest('[data-pub-todas]');
    if (pt) {
      const sec = pt.closest('.crono-sec'), hoy = hoyIso();
      sec.querySelectorAll('tr[data-clave]').forEach(tr => {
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
      const tr = qa.closest('tr[data-clave]');
      _areas[tr.dataset.clave] = _areas[tr.dataset.clave].filter(a => a !== qa.dataset.quitarArea);
      repintarChips(tr); return;
    }
    const q = e.target.closest('[data-quitar]');
    if (!q) return;
    e.preventDefault();
    const tr = q.closest('tr[data-clave]');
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
    for (const tr of body.querySelectorAll('tr[data-clave]')) {
      if (!tr.querySelector('.crono-sel').checked) continue;
      const s = _info.secciones.find(x => x.tabla === tr.dataset.tabla);
      const m = s.metas.find(x => x.idx === Number(tr.dataset.idx));
      const fecha = tr.querySelector('.crono-fecha').value, hora = tr.querySelector('.crono-hora').value || '09:00';
      const responsables = _resp[tr.dataset.clave] || [], areas = _areas[tr.dataset.clave] || [];
      const abrir = el => { tr.closest('details').open = true; tr.closest('tbody').classList.remove('hidden'); el.classList.remove('sr-only'); el.focus(); };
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
