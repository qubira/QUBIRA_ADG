/* ============================================================
   Cronograma de un plan: las metas de la tabla «Actividades» del plan
   se agendan en el Calendario de QUBIRA a nombre de su responsable,
   que recibe el aviso en la campana. API: /documentos/:codigo/cronograma
   ============================================================ */
import { api } from '../api.js';
import { toast, showModal, closeModal, icon, spinner } from '../utils.js';

const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const fmt = iso => (iso ? iso.split('-').reverse().join('/') : '—');
const hoyIso = () => new Date(Date.now() - new Date().getTimezoneOffset() * 60000).toISOString().slice(0, 10);

/* Estados en los que el plan ya se puede llevar al calendario */
export const PLAN_PROGRAMABLE = ['APROBADO', 'VIGENTE', 'EMITIDA', 'ACEPTADA', 'ARCHIVADO'];

export async function abrirCronograma(codigo) {
  showModal(`${icon('event_note', 20)} Cronograma del plan`, `<div class="py-10 flex justify-center">${spinner ? spinner() : 'Cargando…'}</div>`, '2xl');
  let info;
  try {
    info = await api.get(`/documentos/${encodeURIComponent(codigo)}/cronograma`);
  } catch (e) {
    document.getElementById('modal-body').innerHTML = `<p class="text-sm text-red-600">${esc(e.message)}</p>`;
    return;
  }
  pintar(info);
}

function opcionesPersonas(personas, sel) {
  return '<option value="">Elegir responsable…</option>' + personas.map(p =>
    `<option value="${p.id}"${Number(sel) === p.id ? ' selected' : ''}>${esc(p.nombre)}${p.area ? ' · ' + esc(p.area) : ''}</option>`).join('');
}

function pintar(info) {
  const body = document.getElementById('modal-body');
  if (!body) return;
  const hoy = hoyIso();
  const metas = info.metas || [];
  if (!metas.length) {
    body.innerHTML = `<p class="text-sm text-gray-600">Este plan no tiene metas en su tabla <b>Actividades</b>. Agrégalas en el plan para poder programarlas.</p>`;
    return;
  }
  const filas = metas.map(m => {
    const prog = (m.programado || []).find(p => p.tipo === 'fin');
    const fecha = prog?.fecha || m.fin || m.inicio || '';
    const vencida = fecha && fecha < hoy;
    const marcar = !prog && !vencida;
    return `
    <tr class="border-b border-gray-100 align-top" data-idx="${m.idx}">
      <td class="py-3 pr-2"><input type="checkbox" class="crono-sel h-4 w-4 accent-primary-600" ${marcar ? 'checked' : ''} aria-label="Programar la meta ${esc(m.fase)}"></td>
      <td class="py-3 pr-3">
        <div class="flex items-center gap-2 flex-wrap">
          <span class="inline-flex h-6 min-w-6 items-center justify-center rounded-full bg-primary-50 px-1.5 text-xs font-bold text-primary-700">${esc(m.fase)}</span>
          <span class="font-medium text-gray-900">${esc(m.actividad)}</span>
          ${prog ? `<span class="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 border border-emerald-200">${icon('event_available', 12)} Programada ${fmt(prog.fecha)} ${esc(prog.hora)}</span>` : ''}
          ${vencida && !prog ? '<span class="rounded-full bg-gray-100 px-2 py-0.5 text-[11px] font-semibold text-gray-500">Fecha pasada</span>' : ''}
        </div>
        ${m.criterio ? `<p class="mt-1 text-xs text-gray-500">${icon('flag', 12)} Se cumple cuando: ${esc(m.criterio)}</p>` : ''}
        <p class="mt-0.5 text-xs text-gray-400">Periodo en el plan: ${fmt(m.inicio)} al ${fmt(m.fin)} · Responsable en el plan: ${esc(m.responsable_area || '—')}</p>
      </td>
      <td class="py-3 pr-2"><input type="date" class="crono-fecha input text-sm w-[9.5rem]" value="${esc(fecha)}" aria-label="Fecha límite de la meta ${esc(m.fase)}"></td>
      <td class="py-3 pr-2"><input type="time" class="crono-hora input text-sm w-[6.5rem]" value="${esc(prog?.hora || '09:00')}" aria-label="Hora del recordatorio"></td>
      <td class="py-3"><select class="crono-resp input text-sm w-[13rem]" aria-label="Responsable de la meta ${esc(m.fase)}">${opcionesPersonas(info.personas || [], prog?.responsable_id || m.responsable_sugerido)}</select></td>
    </tr>`;
  }).join('');

  body.innerHTML = `
    <div class="space-y-4">
      <div class="rounded-xl border border-primary-100 bg-primary-50/60 px-4 py-3 text-sm text-gray-700">
        <p class="font-semibold text-gray-900">${esc(info.codigo)} · ${esc(info.titulo)}</p>
        <p class="mt-1">Marca las metas que quieres llevar al <b>Calendario</b>. Cada una se agenda en su fecha límite a nombre del responsable, y a esa persona le llega un aviso en la campana. Si una meta ya estaba programada, se reemplaza por la nueva fecha.</p>
      </div>
      ${info.puede_programar ? '' : '<p class="rounded-lg bg-amber-50 border border-amber-200 px-3 py-2 text-sm text-amber-800">Solo ADG, GG o quien creó el plan puede programar su cronograma. Puedes ver lo que ya está programado.</p>'}
      <div class="overflow-x-auto">
        <table class="w-full text-sm">
          <thead><tr class="border-b border-gray-200 text-left text-xs font-semibold uppercase tracking-wide text-gray-500">
            <th class="py-2 pr-2"><input type="checkbox" id="crono-todas" class="h-4 w-4 accent-primary-600" aria-label="Marcar todas"></th>
            <th class="py-2 pr-3">Meta</th><th class="py-2 pr-2">Fecha límite</th><th class="py-2 pr-2">Hora</th><th class="py-2">Responsable</th>
          </tr></thead>
          <tbody>${filas}</tbody>
        </table>
      </div>
      <label class="flex items-center gap-2 text-sm text-gray-700"><input type="checkbox" id="crono-inicio" class="h-4 w-4 accent-primary-600"> Agendar también el día de inicio de cada meta (si tiene fecha de inicio futura)</label>
      <p id="crono-msg" class="text-sm" role="status"></p>
      <div class="flex flex-wrap items-center justify-end gap-2 border-t border-gray-100 pt-4">
        <button type="button" class="btn-secondary" id="crono-cerrar">Cerrar</button>
        ${info.puede_programar ? `<button type="button" class="btn-primary" id="crono-guardar">${icon('send', 16)} Programar y avisar</button>` : ''}
      </div>
    </div>`;

  const sels = [...body.querySelectorAll('.crono-sel')];
  const todas = body.querySelector('#crono-todas');
  const sync = () => { todas.checked = sels.every(s => s.checked); todas.indeterminate = !todas.checked && sels.some(s => s.checked); };
  todas.addEventListener('change', () => { sels.forEach(s => { s.checked = todas.checked; }); });
  sels.forEach(s => s.addEventListener('change', sync)); sync();
  body.querySelector('#crono-cerrar').addEventListener('click', closeModal);

  const btn = body.querySelector('#crono-guardar');
  if (!btn) { sels.forEach(s => { s.disabled = true; }); todas.disabled = true; return; }
  btn.addEventListener('click', async () => {
    const msg = body.querySelector('#crono-msg');
    msg.className = 'text-sm text-red-600'; msg.textContent = '';
    const conInicio = body.querySelector('#crono-inicio').checked;
    const items = [];
    for (const tr of body.querySelectorAll('tbody tr')) {
      if (!tr.querySelector('.crono-sel').checked) continue;
      const m = metas.find(x => x.idx === Number(tr.dataset.idx));
      const fecha = tr.querySelector('.crono-fecha').value, hora = tr.querySelector('.crono-hora').value || '09:00';
      const resp = tr.querySelector('.crono-resp').value;
      if (!fecha) { msg.textContent = `Pon la fecha límite de la meta ${m.fase}.`; tr.querySelector('.crono-fecha').focus(); return; }
      if (!resp) { msg.textContent = `Elige el responsable de la meta ${m.fase}.`; tr.querySelector('.crono-resp').focus(); return; }
      items.push({ idx: m.idx, tipo: 'fin', fecha, hora, responsable_id: Number(resp) });
      if (conInicio && m.inicio && m.inicio >= hoyIso() && m.inicio !== fecha) items.push({ idx: m.idx, tipo: 'inicio', fecha: m.inicio, hora, responsable_id: Number(resp) });
    }
    if (!items.length) { msg.textContent = 'Marca al menos una meta.'; return; }
    btn.disabled = true; btn.innerHTML = `${icon('hourglass_top', 16)} Programando…`;
    try {
      const r = await api.post(`/documentos/${encodeURIComponent(info.codigo)}/cronograma`, { items });
      toast(`${r.programadas} ${r.programadas === 1 ? 'evento quedó' : 'eventos quedaron'} en el Calendario y se avisó al responsable`);
      pintar(await api.get(`/documentos/${encodeURIComponent(info.codigo)}/cronograma`));
    } catch (e) {
      msg.textContent = e.message;
      btn.disabled = false; btn.innerHTML = `${icon('send', 16)} Programar y avisar`;
    }
  });
}
