/* ============================================================
   Documentación — catálogo de tipos y plantillas por documento
   (CODIFICACION.md §4). Cada tipo define:
   - sus datos de catálogo (nombre, clase, uso, ruta por defecto);
   - si deriva a otras áreas (áreas participantes que revisan en la ruta);
   - sus pestañas de contenido, armadas con secciones genéricas:
       campos  → rejilla de campos sueltos
       texto   → párrafo largo
       lista   → tabla editable (filas y columnas)
       areas   → selección de áreas (p. ej. «Para» de un memorando)
   El informe de estado de proyecto conserva su editor propio
   (informes-estado.js); aquí está todo lo demás.
   ============================================================ */
import { icon } from '../utils.js';

export const NOMBRES_AREAS = {
  ADG: 'Alta Dirección Gerencial',
  GG: 'Gerencia General',
  DST: 'Desarrollo de Seguridad y Tecnología',
  OTI: 'Oficina de Tecnología de la Información',
  ORH: 'Oficina de Recursos Humanos',
  OCOS: 'Oficina de Centro de Operaciones y Servicios',
  ODN: 'Oficina de Desarrollo de Negocios',
  OPP: 'Oficina de Presupuestos y Planeación',
  OCM: 'Oficina de Comunicación y Marketing',
  ODACL: 'Oficina de Asuntos Corporativos y Legales',
};
export const AREAS = Object.keys(NOMBRES_AREAS);
export const nombreArea = sigla => NOMBRES_AREAS[sigla] ? `${sigla} – ${NOMBRES_AREAS[sigla]}` : sigla;

// Clasificación de la información (ISO/IEC 27001, control 5.12)
export const CLASIFICACIONES = ['Pública', 'Uso interno', 'Confidencial', 'Restringida'];

/* ─── Catálogo de tipos ───────────────────────────────────────────────
   ruta: texto con {A} = área que emite. revisoras: áreas fijas que revisan
   (para sus observaciones). externo: se entrega a terceros (sin línea de ruta). */
export const TIPOS_DOC = {
  INF: { nombre: 'Informe', clase: 'DOC', icono: 'summarize', derivable: true, elevable: true,
    uso: 'Reportar hechos, avances, análisis o resultados a la jefatura.',
    ruta: '{A} crea → áreas participantes revisan → {A} aprueba',
    detalles: ['Estado de Proyecto', 'Gestión', 'Técnico', 'Resultados', 'Incidente', 'Cierre de periodo'] },
  MEM: { nombre: 'Memorando', clase: 'DOC', icono: 'campaign', derivable: true,
    uso: 'Comunicar de forma oficial una instrucción, disposición o aviso interno.',
    ruta: '{A} crea → áreas participantes revisan → {A} aprueba',
    detalles: ['Disposición', 'Designación', 'Aviso', 'Recordatorio de política', 'Circular'] },
  SOL: { nombre: 'Solicitud', clase: 'DOC', icono: 'move_to_inbox', destino: true,
    uso: 'Pedir formalmente a otra área un recurso, servicio, acceso o acción.',
    ruta: '{A} crea → {A} aprueba → área destino revisa',
    detalles: ['Recursos', 'Acceso', 'Servicio', 'Compra', 'Personal', 'Información'] },
  ACT: { nombre: 'Acta', clase: 'DOC', icono: 'groups', derivable: true,
    uso: 'Registrar lo tratado y acordado en una reunión, auditoría o entrega.',
    ruta: '{A} crea → áreas participantes revisan → {A} aprueba',
    detalles: ['Reunión', 'Directorio', 'Inicio de proyecto', 'Entrega y recepción', 'Inspección', 'Revisión por la dirección'] },
  PLN: { nombre: 'Plan', clase: 'DOC', icono: 'flag', derivable: true,
    uso: 'Fijar objetivos, actividades, responsables, plazos y recursos.',
    ruta: '{A} crea → áreas participantes revisan → {A} aprueba (sin participantes: {A} revisa → GG aprueba)',
    detalles: ['Plan anual', 'Plan estratégico', 'Plan de mejora', 'Plan de capacitación', 'Plan de tratamiento de riesgos', 'Plan de continuidad',
      'Plan de comunicación y contenidos', 'Plan de marketing', 'Plan de expansión'] },
  CLG: { nombre: 'Consulta legal', clase: 'DOC', icono: 'gavel', revisoras: ['ODACL'],
    uso: 'Pedir a ODACL una opinión jurídica antes de decidir y dejarla registrada.',
    ruta: '{A} crea → ODACL revisa → ODACL aprueba',
    detalles: ['Contractual', 'Laboral', 'Societaria', 'Protección de datos', 'Regulatoria'] },
  CTR: { nombre: 'Contrato', clase: 'DOC', icono: 'handshake', revisoras: ['ODACL'], externo: true,
    uso: 'Formalizar obligaciones con un cliente, proveedor, trabajador o aliado.',
    ruta: '{A} crea → ODACL revisa → ADG aprueba',
    detalles: ['Proyecto', 'Servicio', 'Externo', 'Laboral', 'Convenio', 'Adenda'] },
  CST: { nombre: 'Constancia', clase: 'DOC', icono: 'workspace_premium', externo: true,
    uso: 'Certificar ante terceros un hecho (trabajo, participación, cumplimiento).',
    ruta: 'Se emite sin aprobación (nivel N3 o superior de {A})',
    detalles: ['Trabajo', 'Prácticas', 'Participación', 'Cumplimiento', 'No adeudo'] },
  PRF: { nombre: 'Proforma', clase: 'VER', icono: 'request_quote', revisoras: ['OPP', 'GG'], externo: true,
    uso: 'Cotizar alcance, precio y condiciones antes de un contrato.',
    ruta: '{A} crea → OPP revisa (valorización) → GG aprueba',
    detalles: ['Producto', 'Servicio', 'Proyecto', 'Alquiler'] },
  FMT: { nombre: 'Formato', clase: 'VER', icono: 'description',
    uso: 'Crear o actualizar una plantilla o modelo oficial del área.',
    ruta: '{A} crea → {A} aprueba',
    detalles: ['Plantilla', 'Modelo de documento', 'Registro', 'Checklist', 'Anexo'] },
  // Registros: se crean en su módulo, no aquí
  CLI: { nombre: 'Cliente', clase: 'REG', icono: 'storefront', registro: 'Se registra en ODN · Comercial (ODN-CLI-NNNN).' },
  PRY: { nombre: 'Proyecto', clase: 'REG', icono: 'folder', registro: 'Se registra en Proyectos (OTI-PRY-NNNN).' },
  CAS: { nombre: 'Caso de soporte', clase: 'REG', icono: 'support_agent', registro: 'Se registra en Casos de soporte (OCOS-CAS-AAAA-NNN).' },
};
export const TIPOS_CREABLES = Object.keys(TIPOS_DOC).filter(t => TIPOS_DOC[t].clase !== 'REG');
export const CLASE_ETIQUETA = { DOC: 'Documento', VER: 'Versionado', REG: 'Registro' };
export const nombreTipo = t => TIPOS_DOC[t]?.nombre || t;
export const rutaTipo = (t, area) => (TIPOS_DOC[t]?.ruta || '').replaceAll('{A}', area || 'ADG');

/* Código que tendrá el documento: el servidor pone el número al emitir */
export function codigoProvisional(inf) {
  if (inf.codigo) return inf.codigo;
  const t = TIPOS_DOC[inf.tipo_doc];
  const anio = inf.tipo_doc === 'FMT' ? '' : '-AAAA';
  return `${inf.area || 'ADG'}-${inf.tipo_doc}${t?.clase === 'REG' ? '' : anio}-[SE ASIGNA AL EMITIR]`;
}

/* ─── Secciones reutilizables ───────────────────────────────────────── */
const S = {
  titulo: titulo => ({ tipo: 'titulo', titulo }),
  campos: (titulo, campos, opts = {}) => ({ tipo: 'campos', titulo, campos, ...opts }),
  texto: (key, titulo, opts = {}) => ({ tipo: 'texto', key, titulo, rows: 5, ...opts }),
  lista: (key, titulo, columnas, opts = {}) => ({ tipo: 'lista', key, titulo, columnas, ...opts }),
  areas: (key, titulo, ayuda) => ({ tipo: 'areas', key, titulo, ayuda }),
};
const c = (key, label, input = 'text', extra = {}) => ({ key, label, input, ...extra });
const VINETAS = 'Escribe cada punto en una l\u00ednea que empiece con \u00ab- \u00bb para mostrarlo como vi\u00f1eta.';
/* Tipos con numeración fija escrita en sus títulos (modelo Word): número que toma «Observaciones por área» */
export const NUMERACION_FIJA = { PLN: 15 };
/* Tipos de plan: cada uno muestra sus propias herramientas (secciones con `enfoque`) */
export const ENFOQUES_PLAN = { general: 'General', contenido: 'Comunicación y contenidos', pais: 'Expansión a otro país' };
const ESTADOS_PIEZA = ['Por aprobar', 'Aprobado', 'Con cambios', 'Producido', 'Programado', 'Publicado', 'Descartado'];
const CLAVES_PAIS = ['estructura', 'opciones_datos', 'sesion_pais', 'fichas_producto', 'forma_societaria', 'parametros_pais'];
const tieneDato = v => !(v == null || v === '' || (Array.isArray(v) && !v.length));
/* Enfoque del plan: el elegido o, si no hay, el que se deduce de lo ya escrito */
export function enfoquePlan(dat) {
  if (dat.enfoque_plan) return dat.enfoque_plan;
  return CLAVES_PAIS.some(k => tieneDato(dat[k])) ? ENFOQUES_PLAN.pais : ENFOQUES_PLAN.general;
}
/* Una sección con `enfoque` solo se muestra en ese tipo de plan, salvo que ya tenga datos */
function seccionVisible(sec, dat) {
  if (!sec.enfoque) return true;
  if (sec.enfoque.includes(enfoquePlan(dat))) return true;
  return sec.key ? tieneDato(dat[sec.key]) : false;
}
const NIVELES = ['Alta', 'Media', 'Baja'];
const riesgos = () => S.lista('riesgos', 'Riesgos (ISO 31000)', [
  c('riesgo', 'Riesgo'), c('probabilidad', 'Probabilidad', 'select', { opciones: NIVELES }),
  c('impacto', 'Impacto', 'select', { opciones: NIVELES }), c('tratamiento', 'Tratamiento / control'), c('responsable', 'Responsable'),
], { boton: 'Agregar riesgo', vacio: 'Sin riesgos identificados.', nuevo: { probabilidad: 'Media', impacto: 'Media' } });

export const PLANTILLAS = {
  INF: [
    { id: 'contenido', label: 'Contenido', secciones: [
      S.texto('resumen_ejecutivo', 'Resumen ejecutivo', { placeholder: 'Síntesis de lo que el lector debe saber y decidir.' }),
      S.texto('antecedentes', 'Antecedentes'),
      S.texto('objetivo_alcance', 'Objetivo y alcance', { rows: 3 }),
      S.texto('desarrollo', 'Desarrollo y análisis', { rows: 10, ayuda: 'Puedes citar figuras de Anexos con [[figura:N]].' }),
    ] },
    { id: 'hallazgos', label: 'Hallazgos y riesgos', secciones: [
      S.lista('hallazgos', 'Hallazgos', [c('hallazgo', 'Hallazgo'), c('evidencia', 'Evidencia'), c('impacto', 'Impacto', 'select', { opciones: NIVELES })],
        { boton: 'Agregar hallazgo', vacio: 'Sin hallazgos registrados.', nuevo: { impacto: 'Media' } }),
      riesgos(),
    ] },
    { id: 'conclusiones', label: 'Conclusiones', secciones: [
      S.texto('conclusiones', 'Conclusiones'),
      S.texto('recomendacion', 'Recomendaciones'),
      S.lista('acciones', 'Acciones propuestas', [c('accion', 'Acción'), c('responsable', 'Responsable'), c('plazo', 'Plazo', 'date')],
        { boton: 'Agregar acción', vacio: 'Sin acciones propuestas.' }),
      S.texto('hoja_respuesta', 'Respuesta esperada de la jefatura', { rows: 3, placeholder: 'Qué decisión o respuesta se espera y en qué plazo.' }),
    ] },
  ],
  MEM: [
    { id: 'contenido', label: 'Memorando', secciones: [
      S.areas('destinatarios', 'Para (áreas destinatarias)', 'Se imprime en el encabezado «Para». Las áreas que revisan antes de emitir se eligen en Portada.'),
      S.campos('Datos del memorando', [c('asunto', 'Asunto', 'text', { ancho: 'full' }), c('con_copia', 'Con copia a'), c('vigencia_desde', 'Rige desde', 'date')]),
      S.texto('cuerpo', 'Contenido', { rows: 10 }),
      S.lista('disposiciones', 'Disposiciones', [c('disposicion', 'Disposición'), c('responsable', 'Responsable'), c('plazo', 'Plazo', 'date')],
        { boton: 'Agregar disposición', vacio: 'Sin disposiciones específicas.' }),
    ] },
  ],
  SOL: [
    { id: 'contenido', label: 'Solicitud', secciones: [
      S.campos('Datos de la solicitud', [c('asunto', 'Asunto', 'text', { ancho: 'full' }),
        c('prioridad', 'Prioridad', 'select', { opciones: ['Normal', 'Urgente', 'Crítica'] }), c('fecha_requerida', 'Fecha requerida', 'date')]),
      S.texto('justificacion', 'Justificación', { rows: 5 }),
      S.lista('items', 'Detalle de lo solicitado', [c('descripcion', 'Descripción'), c('cantidad', 'Cantidad', 'number'), c('unidad', 'Unidad'), c('observacion', 'Observación')],
        { boton: 'Agregar ítem', vacio: 'Sin ítems.', nuevo: { cantidad: 1 } }),
      S.texto('impacto', 'Impacto si no se atiende', { rows: 3 }),
    ] },
  ],
  ACT: [
    { id: 'reunion', label: 'Reunión', secciones: [
      S.campos('Datos de la reunión', [
        c('tipo_reunion', 'Tipo', 'select', { opciones: ['Ordinaria', 'Extraordinaria', 'De inicio', 'De seguimiento', 'De cierre', 'Auditoría / inspección'] }),
        c('modalidad', 'Modalidad', 'select', { opciones: ['Presencial', 'Virtual', 'Mixta'] }),
        c('fecha_reunion', 'Fecha', 'date'), c('hora_inicio', 'Hora de inicio', 'time'), c('hora_fin', 'Hora de fin', 'time'), c('lugar', 'Lugar o enlace')]),
      S.lista('participantes', 'Participantes', [c('nombre', 'Nombre'), c('area', 'Área', 'select', { opciones: ['', ...AREAS, 'Externo'] }), c('cargo', 'Cargo'),
        c('asistencia', 'Asistencia', 'select', { opciones: ['Asistió', 'Justificó', 'No asistió'] })],
        { boton: 'Agregar participante', vacio: 'Sin participantes registrados.', nuevo: { asistencia: 'Asistió' } }),
    ] },
    { id: 'desarrollo', label: 'Agenda y acuerdos', secciones: [
      S.lista('agenda', 'Agenda', [c('punto', 'Punto de agenda')], { boton: 'Agregar punto', vacio: 'Sin puntos de agenda.' }),
      S.texto('desarrollo', 'Desarrollo de la reunión', { rows: 8 }),
      S.lista('acuerdos', 'Acuerdos', [c('acuerdo', 'Acuerdo'), c('responsable', 'Responsable'), c('plazo', 'Plazo', 'date'),
        c('estado', 'Estado', 'select', { opciones: ['Pendiente', 'En curso', 'Cumplido'] })],
        { boton: 'Agregar acuerdo', vacio: 'Sin acuerdos registrados.', nuevo: { estado: 'Pendiente' } }),
      S.campos('Siguiente reunión', [c('proxima_reunion', 'Fecha', 'date'), c('proxima_agenda', 'Tema previsto')]),
    ] },
  ],
  // Plan: estructura del modelo Word ADG-PLN (numeración fija 1–15). Las subsecciones
  // (nivel 2) se numeran solas al imprimir (8.1, 8.2…) según las que tengan contenido.
  // `enfoque`: la sección solo aparece en ese tipo de plan (o si ya tiene datos).
  PLN: [
    { id: 'resumen', label: '1–5 Resumen y alcance', secciones: [
      S.campos('Tipo de plan', [c('enfoque_plan', 'Enfoque del plan', 'select', { opciones: Object.values(ENFOQUES_PLAN) })],
        { soloEdicion: true, ayuda: 'Muestra las herramientas propias de cada tipo de plan (calendario de publicaciones, estructura por país…). No se imprime.' }),
      S.titulo('1. Resumen ejecutivo'),
      S.texto('resumen_ejecutivo', 'Resumen ejecutivo', { intro: true, rows: 8 }),
      S.titulo('2. Periodo del plan'),
      S.campos('Periodo del plan', [c('periodo_inicio', 'Inicio'), c('periodo_fin', 'Fin estimado'), c('responsable_plan', 'Responsable del plan'), c('revision_plan', 'Revisión')], { intro: true }),
      S.titulo('3. Objetivo general'),
      S.texto('objetivo_general', 'Objetivo general', { intro: true, rows: 4 }),
      S.titulo('4. Objetivos específicos e indicadores'),
      S.lista('objetivos_especificos', 'Objetivos específicos e indicadores', [c('objetivo', 'Objetivo'), c('indicador', 'Indicador'), c('meta', 'Meta')],
        { intro: true, boton: 'Agregar objetivo', vacio: 'Sin objetivos específicos.' }),
      S.titulo('5. Alcance'),
      S.texto('alcance_incluye', 'Incluye', { nivel: 3, rows: 6, ayuda: VINETAS }),
      S.texto('alcance_no_incluye', 'No incluye', { nivel: 3, rows: 4, ayuda: VINETAS }),
      S.lista('publico_objetivo', 'Público objetivo', [c('segmento', 'Segmento'), c('necesidad', 'Qué necesita o busca', 'textarea'), c('canal', 'Dónde se le encuentra')],
        { nivel: 3, boton: 'Agregar segmento', vacio: 'Sin público definido.' }),
    ] },
    { id: 'diagnostico', label: '6–7 Diagnóstico y decisiones', secciones: [
      S.titulo('6. Punto de partida'),
      S.texto('punto_partida_intro', 'Introducción', { intro: true, rows: 2 }),
      S.lista('punto_partida', 'Puntos que deben cambiar', [c('hoy', 'Hoy'), c('donde', 'Dónde está'), c('cambia', 'Qué cambia')], { intro: true, boton: 'Agregar punto' }),
      S.lista('foda', 'Análisis FODA', [c('factor', 'Factor', 'select', { opciones: ['Fortaleza', 'Oportunidad', 'Debilidad', 'Amenaza'] }), c('descripcion', 'Descripción', 'textarea')],
        { nivel: 3, boton: 'Agregar factor', vacio: 'Sin análisis FODA.', nuevo: { factor: 'Fortaleza' } }),
      S.titulo('7. Decisiones adoptadas y ajustes'),
      S.texto('decisiones_intro', 'Introducción', { intro: true, rows: 2 }),
      S.lista('decisiones', 'Decisiones', [c('tema', 'Tema'), c('decision', 'Decisión'), c('veredicto', 'Veredicto'), c('ajuste', 'Ajuste incorporado')], { intro: true, boton: 'Agregar decisión' }),
    ] },
    { id: 'diseno', label: '8 Diseño de la solución', secciones: [
      S.titulo('8. Diseño de la solución'),
      S.texto('diseno_intro', 'Introducción', { intro: true, rows: 3 }),
      // Generales: sirven para cualquier plan
      S.lista('lineas_accion', 'Líneas de acción', [c('linea', 'Línea'), c('objetivo', 'Objetivo', 'textarea'), c('frecuencia', 'Frecuencia u horario'), c('cierre', 'Resultado o cierre esperado')],
        { nivel: 2, boton: 'Agregar línea', vacio: 'Sin líneas de acción.' }),
      S.lista('especificaciones', 'Especificaciones y estándares', [c('aspecto', 'Aspecto'), c('especificacion', 'Especificación', 'textarea')],
        { nivel: 2, boton: 'Agregar especificación', vacio: 'Sin especificaciones.' }),
      S.lista('etapas', 'Etapas o temas por periodo', [c('periodo', 'Periodo'), c('tema', 'Tema'), c('enfoque', 'Enfoque', 'textarea')],
        { nivel: 2, boton: 'Agregar etapa', vacio: 'Sin etapas.' }),
      S.lista('fechas_clave', 'Fechas clave', [c('fecha', 'Fecha'), c('evento', 'Qué pasa'), c('uso', 'Cómo se aprovecha', 'textarea')],
        { nivel: 2, boton: 'Agregar fecha', vacio: 'Sin fechas clave.' }),
      // Comunicación y contenidos
      S.lista('calendario', 'Calendario de publicaciones', [c('codigo', 'N.º'), c('fecha', 'Fecha', 'date'), c('hora', 'Hora', 'time'),
        c('linea', 'Línea'), c('titulo', 'Título'), c('gancho', 'Texto en pantalla'), c('guion', 'Guion (voz)', 'textarea'), c('hashtags', 'Hashtags'),
        c('estado', 'Estado', 'select', { opciones: ESTADOS_PIEZA })],
        { nivel: 2, enfoque: [ENFOQUES_PLAN.contenido], boton: 'Agregar publicación', vacio: 'Sin publicaciones programadas.', nuevo: { estado: 'Por aprobar' }, conteo: 'estado' }),
      S.lista('hashtags', 'Hashtags y palabras clave', [c('grupo', 'Grupo o línea'), c('etiquetas', 'Etiquetas', 'textarea'), c('uso', 'Cómo se usan')],
        { nivel: 2, enfoque: [ENFOQUES_PLAN.contenido], boton: 'Agregar grupo', vacio: 'Sin hashtags.' }),
      S.lista('checklist', 'Lista de verificación', [c('paso', 'Paso', 'textarea'), c('responsable', 'Responsable'), c('momento', 'Cuándo')],
        { nivel: 2, boton: 'Agregar paso', vacio: 'Sin lista de verificación.' }),
      // Expansión a otro país
      S.texto('estructura', 'Estructura de países y entidades', { nivel: 2, rows: 8, ayuda: VINETAS, enfoque: [ENFOQUES_PLAN.pais] }),
      S.lista('opciones_datos', 'Separación de los datos', [c('opcion', 'Opción'), c('como', 'Cómo funciona', 'textarea'), c('evaluacion', 'Evaluación', 'textarea')], { nivel: 2, boton: 'Agregar opción', enfoque: [ENFOQUES_PLAN.pais] }),
      S.texto('separacion_practica', 'Detalle de la separación', { intro: true, rows: 6, enfoque: [ENFOQUES_PLAN.pais] }),
      S.texto('sesion_pais', 'Inicio de sesión y sesión por país', { nivel: 2, rows: 10, enfoque: [ENFOQUES_PLAN.pais] }),
      S.texto('codificacion', 'Codificación de documentos', { nivel: 2, rows: 8, enfoque: [ENFOQUES_PLAN.pais] }),
      S.lista('fichas_producto', 'Productos: crearlos en un país y venderlos en otro', [c('ficha', 'Ficha'), c('guarda', 'Qué guarda', 'textarea'), c('dueno', 'De quién es')], { nivel: 2, boton: 'Agregar ficha', enfoque: [ENFOQUES_PLAN.pais] }),
      S.texto('productos_flujo', 'Flujo de productos', { intro: true, rows: 6, enfoque: [ENFOQUES_PLAN.pais] }),
      S.lista('areas_pais', 'Áreas corporativas y locales', [c('tipo', 'Tipo'), c('areas', 'Áreas'), c('funcionan', 'Cómo funcionan', 'textarea')], { nivel: 2, boton: 'Agregar fila', enfoque: [ENFOQUES_PLAN.pais] }),
      S.texto('areas_pais_nota', 'Nota sobre las áreas', { intro: true, rows: 3, enfoque: [ENFOQUES_PLAN.pais] }),
      S.texto('vista_global', 'Vista global consolidada', { nivel: 2, rows: 8, enfoque: [ENFOQUES_PLAN.pais] }),
      S.lista('parametros_pais', 'Parámetros que cambian por país', [c('parametro', 'Parámetro'), c('pe', 'Perú (PE)'), c('ar', 'Argentina (AR)')], { nivel: 2, boton: 'Agregar parámetro', enfoque: [ENFOQUES_PLAN.pais] }),
    ] },
    { id: 'legal', label: '9 Marco legal', secciones: [
      S.titulo('9. Marco legal y regulatorio'),
      S.lista('forma_societaria', 'Forma societaria', [c('aspecto', 'Aspecto'), c('sucursal', 'Sucursal (art. 118, Ley 19.550)'), c('srl', 'S.R.L. (recomendada)'), c('sa', 'S.A.')], { nivel: 2, boton: 'Agregar aspecto', enfoque: [ENFOQUES_PLAN.pais] }),
      S.texto('forma_societaria_texto', 'Recomendación societaria', { intro: true, rows: 7, enfoque: [ENFOQUES_PLAN.pais] }),
      S.lista('normas_aplicables', 'Normas y políticas aplicables', [c('norma', 'Norma o política'), c('exige', 'Qué exige', 'textarea'), c('cumplimiento', 'Cómo se cumple', 'textarea')],
        { nivel: 2, boton: 'Agregar norma', vacio: 'Sin normas registradas.' }),
      S.texto('datos_personales', 'Datos personales', { nivel: 2, rows: 9 }),
      S.texto('datos_personales_nota', 'Nota', { intro: true, estilo: 'nota', rows: 3 }),
      S.texto('equipos_cobros', 'Equipos entre países, propiedad intelectual y cobros', { nivel: 2, rows: 8, enfoque: [ENFOQUES_PLAN.pais] }),
      S.lista('contratos_grupo', 'Contratos del grupo que deben existir antes de operar', [c('contrato', 'Contrato'), c('entre', 'Entre'), c('responsable', 'Responsable')], { nivel: 2, boton: 'Agregar contrato', enfoque: [ENFOQUES_PLAN.pais] }),
      S.lista('autorizaciones', 'Autorizaciones, licencias y derechos', [c('elemento', 'Elemento'), c('requisito', 'Qué se necesita', 'textarea'),
        c('estado', 'Estado', 'select', { opciones: ['Pendiente', 'En trámite', 'Cumplido', 'No aplica'] })],
        { nivel: 2, boton: 'Agregar autorización', vacio: 'Sin autorizaciones.', nuevo: { estado: 'Pendiente' } }),
    ] },
    { id: 'actividades', label: '10–11 Cronograma y presupuesto', secciones: [
      S.titulo('10. Cronograma de actividades'),
      S.texto('cronograma_intro', 'Introducción', { intro: true, rows: 2 }),
      S.lista('actividades', 'Cronograma de actividades', [c('fase', 'N.º'), c('actividad', 'Actividad', 'textarea'), c('responsable', 'Responsable'), c('inicio', 'Inicio'), c('fin', 'Fin'), c('criterio', 'Criterio de salida', 'textarea')],
        { intro: true, boton: 'Agregar actividad', vacio: 'Sin actividades.' }),
      S.lista('roles', 'Roles y responsabilidades', [c('rol', 'Rol'), c('responsable', 'Responsable'), c('responsabilidad', 'Responsabilidad', 'textarea')],
        { nivel: 2, boton: 'Agregar rol', vacio: 'Sin roles definidos.' }),
      S.titulo('11. Presupuesto'),
      S.texto('presupuesto_intro', 'Introducción', { intro: true, rows: 2 }),
      S.lista('presupuesto', 'Presupuesto', [c('concepto', 'Concepto'), c('monto', 'Monto'), c('fuente', 'Fuente')],
        { intro: true, boton: 'Agregar concepto', vacio: 'Sin presupuesto.', total: 'monto' }),
    ] },
    { id: 'riesgos', label: '12–14 Riesgos y seguimiento', secciones: [
      S.titulo('12. Riesgos (ISO 31000)'),
      { ...riesgos(), intro: true },
      S.titulo('13. Seguimiento y control'),
      S.texto('seguimiento', 'Seguimiento y control', { intro: true, rows: 6 }),
      S.lista('tablero_indicadores', 'Tablero de indicadores', [c('indicador', 'Indicador'), c('que_indica', 'Qué indica', 'textarea'), c('frecuencia', 'Frecuencia'),
        c('meta', 'Meta'), c('responsable', 'Responsable'), c('resultado', 'Resultado')],
        { nivel: 2, boton: 'Agregar indicador', vacio: 'Sin indicadores.' }),
      S.texto('aprobacion_entregables', 'Aprobación de entregables', { nivel: 2, rows: 4 }),
      S.titulo('14. Decisiones pendientes'),
      S.lista('decisiones_pendientes', 'Decisiones pendientes', [c('decision', 'Decisión'), c('recomendacion', 'Recomendación')], { intro: true, boton: 'Agregar decisión' }),
    ] },
  ],
  CLG: [
    { id: 'consulta', label: 'Consulta', secciones: [
      S.campos('Datos de la consulta', [
        c('materia', 'Materia', 'select', { opciones: ['Contractual', 'Laboral', 'Societaria', 'Protección de datos (Ley 29733)', 'Tributaria', 'Propiedad intelectual', 'Regulatoria', 'Otra'] }),
        c('urgencia', 'Urgencia', 'select', { opciones: ['Normal', 'Urgente'] }), c('fecha_decision', 'Fecha en que se debe decidir', 'date')]),
      S.texto('consulta', 'Consulta', { rows: 5 }),
      S.texto('antecedentes', 'Antecedentes y hechos', { rows: 5 }),
      S.lista('preguntas', 'Preguntas concretas', [c('pregunta', 'Pregunta')], { boton: 'Agregar pregunta', vacio: 'Sin preguntas.' }),
      S.lista('documentos_relacionados', 'Documentos relacionados', [c('documento', 'Documento'), c('codigo', 'Código o enlace')],
        { boton: 'Agregar documento', vacio: 'Sin documentos relacionados.' }),
    ] },
    { id: 'respuesta', label: 'Opinión legal', secciones: [
      S.texto('respuesta_legal', 'Opinión de ODACL', { rows: 8, ayuda: 'La completa ODACL al revisar (o se transcribe su respuesta).' }),
      S.texto('conclusion_legal', 'Conclusión y riesgo legal', { rows: 3 }),
    ] },
  ],
  CTR: [
    { id: 'partes', label: 'Partes', secciones: [
      S.campos('Contraparte', [
        c('contraparte_tipo', 'Tipo de contraparte', 'select', { opciones: ['Cliente', 'Proveedor', 'Trabajador', 'Aliado', 'Otro'] }),
        c('contraparte_nombre', 'Nombre o razón social'), c('contraparte_documento', 'RUC / DNI'), c('contraparte_representante', 'Representante'),
        c('contraparte_domicilio', 'Domicilio', 'text', { ancho: 'full' })]),
      S.campos('Por QUBIRA', [c('qubira_representante', 'Representante'), c('qubira_cargo', 'Cargo')]),
    ] },
    { id: 'condiciones', label: 'Condiciones', secciones: [
      S.texto('objeto', 'Objeto del contrato', { rows: 4 }),
      S.campos('Condiciones económicas y plazo', [c('monto', 'Monto', 'number'), c('moneda', 'Moneda', 'select', { opciones: ['PEN', 'USD'] }),
        c('forma_pago', 'Forma de pago'), c('vigencia_inicio', 'Inicio de vigencia', 'date'), c('vigencia_fin', 'Fin de vigencia', 'date'), c('penalidad', 'Penalidad')]),
      S.lista('clausulas', 'Cláusulas', [c('titulo', 'Título'), c('texto', 'Texto', 'textarea')], { boton: 'Agregar cláusula', vacio: 'Sin cláusulas.' }),
    ] },
  ],
  CST: [
    { id: 'constancia', label: 'Constancia', secciones: [
      S.campos('Persona', [c('persona_nombre', 'Nombres y apellidos'), c('persona_documento', 'DNI / CE'), c('cargo', 'Cargo o rol'),
        c('area_persona', 'Área', 'select', { opciones: ['', ...AREAS] }),
        c('modalidad', 'Modalidad', 'select', { opciones: ['Planilla', 'Locación de servicios', 'Prácticas pre-profesionales', 'Prácticas profesionales', 'Otra'] }),
        c('fecha_inicio', 'Desde', 'date'), c('fecha_fin', 'Hasta (vacío = a la fecha)', 'date')]),
      S.texto('finalidad', 'Finalidad', { rows: 2, placeholder: 'Se expide a solicitud del interesado para los fines que estime convenientes.' }),
      S.texto('texto_constancia', 'Texto de la constancia (opcional)', { rows: 6, ayuda: 'Si queda vacío, se arma con los datos de la persona.' }),
    ] },
  ],
  PRF: [
    { id: 'cliente', label: 'Cliente', secciones: [
      S.campos('Cliente', [c('cliente_nombre', 'Cliente'), c('cliente_documento', 'RUC / DNI'), c('cliente_contacto', 'Contacto'),
        c('moneda', 'Moneda', 'select', { opciones: ['PEN', 'USD'] }), c('validez_dias', 'Validez (días)', 'number'), c('plazo_entrega', 'Plazo de entrega')]),
    ] },
    { id: 'items', label: 'Ítems y condiciones', secciones: [
      S.lista('items', 'Ítems', [c('descripcion', 'Descripción'), c('cantidad', 'Cantidad', 'number'), c('precio', 'Precio unitario', 'number')],
        { boton: 'Agregar ítem', vacio: 'Sin ítems.', nuevo: { cantidad: 1 }, total: 'proforma' }),
      S.campos('Impuestos y descuento', [c('incluye_igv', 'Los precios incluyen IGV', 'select', { opciones: ['No', 'Sí'] }), c('descuento_pct', 'Descuento (%)', 'number')]),
      S.texto('condiciones', 'Condiciones comerciales', { rows: 5 }),
    ] },
  ],
  FMT: [
    { id: 'formato', label: 'Formato', secciones: [
      S.texto('proposito', 'Propósito', { rows: 3 }),
      S.campos('Uso', [c('ambito', 'Área o proceso que lo usa'), c('frecuencia', 'Frecuencia de uso', 'select', { opciones: ['Por evento', 'Diaria', 'Semanal', 'Mensual', 'Anual'] })]),
      S.lista('campos_formato', 'Campos del formato', [c('campo', 'Campo'), c('descripcion', 'Descripción'), c('tipo_dato', 'Tipo de dato'),
        c('obligatorio', 'Obligatorio', 'select', { opciones: ['Sí', 'No'] })], { boton: 'Agregar campo', vacio: 'Sin campos definidos.', nuevo: { obligatorio: 'Sí' } }),
      S.texto('instrucciones', 'Instrucciones de llenado', { rows: 5 }),
    ] },
  ],
};

/* ─── Render (edición) ─────────────────────────────────────────────── */
function esc(s) {
  if (s == null) return '';
  return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
const uidCampo = (() => { let n = 0; return () => `dc-${++n}`; })();

function control(col, valor, attrs) {
  const v = valor ?? '';
  if (col.input === 'select') {
    const ops = col.opciones.includes(v) || v === '' ? col.opciones : [v, ...col.opciones];
    return `<select class="input w-full text-sm" ${attrs}>${ops.map(o => `<option value="${esc(o)}" ${o === v ? 'selected' : ''}>${esc(o || '—')}</option>`).join('')}</select>`;
  }
  if (col.input === 'textarea') return `<textarea rows="2" class="input w-full resize-y text-sm" ${attrs}>${esc(v)}</textarea>`;
  const tipo = ['date', 'number', 'time'].includes(col.input) ? col.input : 'text';
  return `<input type="${tipo}" class="input w-full text-sm" value="${esc(v)}" ${tipo === 'number' ? 'step="any" min="0"' : ''} ${col.placeholder ? `placeholder="${esc(col.placeholder)}"` : ''} ${attrs} />`;
}

export function totalesProforma(dat) {
  const items = dat.items || [];
  const bruto = items.reduce((s, i) => s + (Number(i.cantidad) || 0) * (Number(i.precio) || 0), 0);
  const descuento = bruto * Math.min(100, Math.max(0, Number(dat.descuento_pct) || 0)) / 100;
  const neto = bruto - descuento;
  const incluye = dat.incluye_igv === 'Sí';
  const subtotal = incluye ? neto / 1.18 : neto;
  const igv = subtotal * 0.18;
  return { bruto, descuento, subtotal, igv, total: subtotal + igv, moneda: dat.moneda || 'PEN' };
}
const dinero = (n, moneda = 'PEN') => `${moneda === 'USD' ? 'US$' : 'S/'} ${Number(n || 0).toLocaleString('es-PE', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;

function resumenTotal(seccion, dat) {
  if (seccion.total === 'proforma') {
    const t = totalesProforma(dat);
    return `<dl class="ml-auto grid w-full max-w-xs grid-cols-2 gap-x-4 gap-y-1 text-sm">
      ${t.descuento ? `<dt class="text-gray-500">Descuento</dt><dd class="text-right tabular-nums">− ${dinero(t.descuento, t.moneda)}</dd>` : ''}
      <dt class="text-gray-500">Subtotal</dt><dd class="text-right tabular-nums">${dinero(t.subtotal, t.moneda)}</dd>
      <dt class="text-gray-500">IGV (18%)</dt><dd class="text-right tabular-nums">${dinero(t.igv, t.moneda)}</dd>
      <dt class="font-semibold text-gray-900">Total</dt><dd class="text-right font-semibold tabular-nums">${dinero(t.total, t.moneda)}</dd>
    </dl>`;
  }
  if (seccion.total) {
    const suma = (dat[seccion.key] || []).reduce((s, f) => s + (Number(f[seccion.total]) || 0), 0);
    if (!suma) return '';
    return `<p class="text-right text-sm font-semibold text-gray-900">Total: <span class="tabular-nums">${dinero(suma)}</span></p>`;
  }
  return '';
}

/* «Por aprobar 51 · Producido 42»: cuántas filas hay en cada valor de una columna */
function conteoPor(filas, key) {
  const n = {};
  for (const f of filas) { const v = f[key] || 'Sin dato'; n[v] = (n[v] || 0) + 1; }
  return Object.entries(n).map(([v, k]) => `${esc(v)} <b class="tabular-nums text-gray-700">${k}</b>`).join(' · ');
}

function renderSeccion(sec, dat) {
  if (sec.tipo === 'titulo') {
    return `<h3 class="border-b border-gray-200 pb-1 pt-2 text-base font-bold uppercase tracking-wide text-gray-900">${esc(sec.titulo)}</h3>`;
  }
  if (sec.tipo === 'texto') {
    const id = uidCampo();
    return `<div>
      <label class="label font-semibold" for="${id}">${esc(sec.titulo)}</label>
      <textarea id="${id}" class="input w-full resize-y" rows="${sec.rows}" data-k="${sec.key}" ${sec.placeholder ? `placeholder="${esc(sec.placeholder)}"` : ''}>${esc(dat[sec.key] || '')}</textarea>
      ${sec.ayuda ? `<p class="mt-1 text-xs text-gray-500">${esc(sec.ayuda)}</p>` : ''}
    </div>`;
  }
  if (sec.tipo === 'campos') {
    return `<fieldset class="min-w-0 rounded-xl border border-gray-200 p-4">
      <legend class="px-2 font-semibold text-gray-900">${esc(sec.titulo)}</legend>
      <div class="grid grid-cols-1 gap-3 md:grid-cols-3">
        ${sec.campos.map(col => { const id = uidCampo(); return `<div class="${col.ancho === 'full' ? 'md:col-span-3' : ''}">
          <label class="label text-xs" for="${id}">${esc(col.label)}</label>
          ${control(col, dat[col.key], `id="${id}" data-k="${col.key}" data-input="${col.input}"`)}
        </div>`; }).join('')}
      </div>
      ${sec.ayuda ? `<p class="mt-2 text-xs text-gray-500">${esc(sec.ayuda)}</p>` : ''}
    </fieldset>`;
  }
  if (sec.tipo === 'areas') {
    const marcadas = dat[sec.key] || [];
    return `<fieldset class="min-w-0 rounded-xl border border-gray-200 p-4" data-areas="${sec.key}">
      <legend class="px-2 font-semibold text-gray-900">${esc(sec.titulo)}</legend>
      <div class="flex flex-wrap gap-2">${AREAS.map(a => `
        <label class="inline-flex cursor-pointer items-center gap-2 rounded-lg border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-700" title="${esc(NOMBRES_AREAS[a])}">
          <input type="checkbox" class="h-4 w-4 accent-blue-600" value="${a}" ${marcadas.includes(a) ? 'checked' : ''} /> ${a}
        </label>`).join('')}</div>
      ${sec.ayuda ? `<p class="mt-2 text-xs text-gray-500">${esc(sec.ayuda)}</p>` : ''}
    </fieldset>`;
  }
  if (sec.tipo === 'lista') {
    const filas = dat[sec.key] || [];
    return `<section class="space-y-2" data-lista="${sec.key}">
      <div class="flex flex-wrap items-center justify-between gap-2">
        <h3 class="font-semibold text-gray-900">${esc(sec.titulo)} <span class="text-xs font-normal text-gray-500">(${filas.length})</span></h3>
        ${sec.conteo && filas.length ? `<p class="w-full text-xs text-gray-500 sm:order-last">${conteoPor(filas, sec.conteo)}</p>` : ''}
        <button type="button" class="btn-secondary text-sm" data-agregar="${sec.key}">${icon('add', 16)} ${esc(sec.boton || 'Agregar')}</button>
      </div>
      ${filas.length ? `<div class="overflow-x-auto rounded-xl border border-gray-200">
        <table class="w-full text-sm">
          <thead><tr class="border-b border-gray-100 bg-gray-50/60 text-xs font-semibold uppercase tracking-wider text-gray-500">
            <th class="w-8 px-2 py-2 text-left">#</th>
            ${sec.columnas.map(col => `<th class="px-2 py-2 text-left">${esc(col.label)}</th>`).join('')}
            ${sec.total === 'proforma' ? '<th class="px-2 py-2 text-right">Subtotal</th>' : ''}
            <th class="w-10 px-2 py-2"><span class="sr-only">Quitar</span></th>
          </tr></thead>
          <tbody>${filas.map((f, i) => `<tr class="border-b border-gray-100 align-top" data-fila="${i}">
            <td class="px-2 py-2 text-xs text-gray-400">${i + 1}</td>
            ${sec.columnas.map(col => `<td class="min-w-28 px-2 py-2">${control(col, f[col.key], `data-col="${col.key}" data-input="${col.input}" aria-label="${esc(col.label)} ${i + 1}"`)}</td>`).join('')}
            ${sec.total === 'proforma' ? `<td class="px-2 py-2 text-right tabular-nums" data-subtotal>${dinero((Number(f.cantidad) || 0) * (Number(f.precio) || 0), dat.moneda)}</td>` : ''}
            <td class="px-2 py-2 text-right"><button type="button" class="rounded p-1.5 text-red-500 hover:bg-red-50" data-quitar="${i}" aria-label="Quitar fila ${i + 1}">${icon('delete', 15)}</button></td>
          </tr>`).join('')}</tbody>
        </table>
      </div>` : `<p class="rounded-xl border border-dashed border-gray-300 p-4 text-center text-sm text-gray-500">${esc(sec.vacio || 'Sin registros.')}</p>`}
      <div data-total>${resumenTotal(sec, dat)}</div>
    </section>`;
  }
  return '';
}

export function renderPestana(tipo, tabId, dat) {
  const tab = (PLANTILLAS[tipo] || []).find(t => t.id === tabId);
  if (!tab) return '';
  return `<h2 class="mb-4 border-b pb-2 text-base font-bold text-gray-800">${esc(tab.label)}</h2>
    <div class="space-y-6" data-secciones="${tabId}">${tab.secciones.filter(s => seccionVisible(s, dat)).map(s => renderSeccion(s, dat)).join('')}</div>`;
}

/* Conecta los controles de una pestaña con `dat`. onChange: guardar; volver: repintar la pestaña */
export function wirePestana(tipo, tabId, dat, onChange, volver) {
  const tab = (PLANTILLAS[tipo] || []).find(t => t.id === tabId);
  const raiz = document.querySelector(`[data-secciones="${tabId}"]`);
  if (!tab || !raiz) return;
  const seccionDe = key => tab.secciones.find(s => s.key === key);
  const valor = el => (el.dataset.input === 'number' ? (el.value === '' ? '' : Number(el.value)) : el.value);
  const refrescarTotales = () => raiz.querySelectorAll('[data-lista]').forEach(box => {
    const sec = seccionDe(box.dataset.lista);
    if (!sec?.total) return;
    box.querySelector('[data-total]').innerHTML = resumenTotal(sec, dat);
    if (sec.total === 'proforma') box.querySelectorAll('[data-fila]').forEach(tr => {
      const f = dat[sec.key][Number(tr.dataset.fila)];
      const celda = tr.querySelector('[data-subtotal]');
      if (f && celda) celda.textContent = dinero((Number(f.cantidad) || 0) * (Number(f.precio) || 0), dat.moneda);
    });
  });
  const actualizar = e => {
    const el = e.target;
    if (el.dataset.k) {
      dat[el.dataset.k] = valor(el);
    } else if (el.dataset.col) {
      const key = el.closest('[data-lista]').dataset.lista;
      const fila = Number(el.closest('[data-fila]').dataset.fila);
      dat[key][fila][el.dataset.col] = valor(el);
    } else if (el.closest('[data-areas]')) {
      const box = el.closest('[data-areas]');
      dat[box.dataset.areas] = Array.from(box.querySelectorAll('input:checked'), i => i.value);
    } else return;
    refrescarTotales();
    // Los totales de proforma dependen de campos de otra sección
    if (['moneda', 'descuento_pct', 'incluye_igv'].includes(el.dataset.k)) {
      const box = document.querySelector('[data-lista="items"]');
      if (box) { const sec = PLANTILLAS.PRF[1].secciones[0]; box.querySelector('[data-total]').innerHTML = resumenTotal(sec, dat); }
    }
    onChange();
  };
  raiz.addEventListener('input', actualizar);
  raiz.addEventListener('change', e => { if (e.target.matches('select, input[type="checkbox"]')) actualizar(e); });
  raiz.addEventListener('click', e => {
    const agregar = e.target.closest('[data-agregar]');
    const quitar = e.target.closest('[data-quitar]');
    if (agregar) {
      const sec = seccionDe(agregar.dataset.agregar);
      (dat[sec.key] ||= []).push({ ...(sec.nuevo || {}) });
      onChange();
      volver();
      const filas = document.querySelectorAll(`[data-lista="${sec.key}"] [data-fila]`);
      filas[filas.length - 1]?.querySelector('input, textarea, select')?.focus();
    } else if (quitar) {
      const key = quitar.closest('[data-lista]').dataset.lista;
      dat[key].splice(Number(quitar.dataset.quitar), 1);
      onChange();
      volver();
    }
  });
}

/* ─── Vista previa / impresión ─────────────────────────────────────── */
const vacio = v => v == null || v === '' || (Array.isArray(v) && !v.length);
const fechaLarga = iso => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
  return m ? new Intl.DateTimeFormat('es-PE', { dateStyle: 'long', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : (iso || '');
};
const mostrar = (col, v) => (col.input === 'date' ? fechaLarga(v) : v);

/* Párrafos con viñetas: las líneas que empiezan con «- » o «• » forman una lista */
function parrafos(texto, citar) {
  const bloques = [];
  for (const linea of String(texto).split(/\r?\n/)) {
    const v = /^\s*[-•]\s+(.*)$/.exec(linea);
    const ultimo = bloques[bloques.length - 1];
    if (v) {
      if (ultimo?.tipo === 'ul') ultimo.items.push(v[1]); else bloques.push({ tipo: 'ul', items: [v[1]] });
    } else if (linea.trim()) {
      if (ultimo?.tipo === 'p') ultimo.lineas.push(linea); else bloques.push({ tipo: 'p', lineas: [linea] });
    } else bloques.push({ tipo: 'sep' });
  }
  return bloques.map(b => b.tipo === 'ul'
    ? `<ul class="ml-5 list-disc space-y-1 text-sm leading-relaxed">${b.items.map(x => `<li>${citar(x)}</li>`).join('')}</ul>`
    : b.tipo === 'p' ? `<p class="text-justify text-sm leading-relaxed">${b.lineas.map(citar).join('<br>')}</p>` : '').join('');
}

function previewSeccion(sec, dat, citar, n, fija = false, numSub = null) {
  if (sec.soloEdicion || !seccionVisible(sec, dat)) return '';
  const h = titulo => {
    if (sec.intro) return '';
    if (!fija) return `<h2 class="mb-2 border-b border-gray-300 pb-1 text-sm font-bold uppercase">${n}. ${esc(titulo)}</h2>`;
    if (sec.nivel === 2) return `<h3 class="mb-2 mt-1 text-sm font-bold text-teal-700">${numSub ? `${numSub} ` : ''}${esc(titulo)}</h3>`;
    return `<h4 class="mb-1 text-sm font-bold text-teal-700">${esc(titulo)}</h4>`;
  };
  if (sec.tipo === 'titulo') return fija ? `<h2 class="mb-2 mt-2 border-b border-gray-300 pb-1 text-sm font-bold uppercase">${esc(sec.titulo)}</h2>` : '';
  if (sec.tipo === 'texto') {
    if (vacio(dat[sec.key])) return '';
    if (sec.estilo === 'nota') return `<div class="rounded border border-teal-200 bg-teal-50 px-3 py-2 text-xs leading-relaxed">${parrafos(dat[sec.key], citar)}</div>`;
    return `<div class="space-y-2">${h(sec.titulo)}${parrafos(dat[sec.key], citar)}</div>`;
  }
  if (sec.tipo === 'campos') {
    const llenos = sec.campos.filter(col => !vacio(dat[col.key]));
    if (!llenos.length) return '';
    return `<div>${h(sec.titulo)}<table class="w-full table-fixed border-collapse border border-slate-300 text-xs"><tbody>
      ${llenos.map(col => `<tr><th scope="row" class="w-[30%] border border-slate-300 bg-slate-100 px-3 py-1.5 text-left font-semibold">${esc(col.label)}</th>
        <td class="break-words border border-slate-300 px-3 py-1.5">${esc(mostrar(col, dat[col.key]))}</td></tr>`).join('')}
    </tbody></table></div>`;
  }
  if (sec.tipo === 'areas') {
    if (vacio(dat[sec.key])) return '';
    return `<div>${h(sec.titulo)}<p class="whitespace-pre-line text-sm">${dat[sec.key].map(a => esc(nombreArea(a))).join('\n')}</p></div>`;
  }
  if (sec.tipo === 'lista') {
    const filas = (dat[sec.key] || []).filter(f => sec.columnas.some(col => !vacio(f[col.key])));
    if (!filas.length) return '';
    if (sec.key === 'calendario') return `<div>${h(sec.titulo)}${fichasCalendario(sec, filas, citar)}</div>`;
    const proforma = sec.total === 'proforma';
    let pie = '';
    if (proforma) {
      const t = totalesProforma(dat);
      const fila = (et, v, fuerte) => `<tr><td colspan="${sec.columnas.length + 1}" class="px-3 py-1 text-right ${fuerte ? 'font-bold' : ''}">${et}</td><td class="px-3 py-1 text-right tabular-nums ${fuerte ? 'font-bold' : ''}">${dinero(v, t.moneda)}</td></tr>`;
      pie = (t.descuento ? fila('Descuento', -t.descuento) : '') + fila('Subtotal', t.subtotal) + fila('IGV (18%)', t.igv) + fila('Total', t.total, true);
    } else if (sec.total) {
      const suma = filas.reduce((s, f) => s + (Number(f[sec.total]) || 0), 0);
      if (suma) pie = `<tr><td colspan="${sec.columnas.length + 1}" class="px-3 py-1 text-right font-bold">Total: ${dinero(suma)}</td></tr>`;
    }
    return `<div>${h(sec.titulo)}<table class="w-full border border-gray-200 text-xs">
      <thead><tr class="bg-gray-100 font-semibold"><th class="w-8 px-3 py-1.5 text-left">#</th>${sec.columnas.map(col => `<th class="px-3 py-1.5 text-left">${esc(col.label)}</th>`).join('')}${proforma ? '<th class="px-3 py-1.5 text-right">Subtotal</th>' : ''}</tr></thead>
      <tbody>${filas.map((f, i) => `<tr class="${i % 2 ? 'bg-gray-50' : 'bg-white'}"><td class="px-3 py-1.5 font-bold text-gray-500">${i + 1}</td>
        ${sec.columnas.map(col => `<td class="whitespace-pre-line px-3 py-1.5">${col.input === 'number' && proforma && col.key === 'precio' ? dinero(f[col.key], dat.moneda) : citar(String(mostrar(col, f[col.key]) ?? ''))}</td>`).join('')}
        ${proforma ? `<td class="px-3 py-1.5 text-right tabular-nums">${dinero((Number(f.cantidad) || 0) * (Number(f.precio) || 0), dat.moneda)}</td>` : ''}</tr>`).join('')}</tbody>
      ${pie ? `<tfoot>${pie}</tfoot>` : ''}
    </table></div>`;
  }
  return '';
}

/* Calendario de publicaciones impreso: un resumen por estado y una ficha por pieza
   (en una tabla de 9 columnas el guion no se podría leer en A4) */
function fichasCalendario(sec, filas, citar) {
  const col = Object.fromEntries(sec.columnas.map(x => [x.key, x]));
  const fechaCorta = iso => {
    const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(iso || '');
    return m ? new Intl.DateTimeFormat('es-PE', { weekday: 'short', day: 'numeric', month: 'short', timeZone: 'UTC' }).format(new Date(Date.UTC(+m[1], +m[2] - 1, +m[3]))) : (iso || '');
  };
  const linea = (et, v) => vacio(v) ? '' : `<p class="text-xs leading-relaxed"><span class="font-semibold text-gray-600">${et}:</span> ${citar(String(v))}</p>`;
  const conteo = {};
  for (const f of filas) { const e = f.estado || 'Sin estado'; conteo[e] = (conteo[e] || 0) + 1; }
  return `<p class="mb-2 text-xs text-gray-600">${filas.length} piezas · ${Object.entries(conteo).map(([e, k]) => `${esc(e)}: ${k}`).join(' · ')}</p>
    <div class="space-y-2">${filas.map(f => `<div class="break-inside-avoid rounded border border-gray-200 px-3 py-2">
      <p class="text-xs font-bold text-gray-900">${[f.codigo, fechaCorta(f.fecha), f.hora, f.linea].filter(x => !vacio(x)).map(esc).join(' · ')}${f.estado ? ` <span class="font-normal text-gray-500">(${esc(f.estado)})</span>` : ''}</p>
      ${f.titulo ? `<p class="text-sm font-semibold">${citar(String(f.titulo))}</p>` : ''}
      ${linea(col.gancho.label, f.gancho)}${linea(col.guion.label, f.guion)}${linea(col.hashtags.label, f.hashtags)}
    </div>`).join('')}</div>`;
}

/* Texto estándar de una constancia cuando no se escribió uno propio */
export function textoConstancia(dat) {
  if (dat.texto_constancia?.trim()) return dat.texto_constancia;
  if (!dat.persona_nombre) return '';
  const periodo = dat.fecha_inicio ? ` desde el ${fechaLarga(dat.fecha_inicio)}${dat.fecha_fin ? ` hasta el ${fechaLarga(dat.fecha_fin)}` : ' hasta la fecha'}` : '';
  return `Se deja constancia de que ${dat.persona_nombre}${dat.persona_documento ? `, identificado(a) con documento N.° ${dat.persona_documento}` : ''}, `
    + `${dat.fecha_fin ? 'prestó' : 'presta'} servicios en QUBIRA S.A.C.${dat.cargo ? ` en el cargo de ${dat.cargo}` : ''}`
    + `${dat.area_persona ? `, en la ${NOMBRES_AREAS[dat.area_persona] || dat.area_persona}` : ''}${dat.modalidad ? ` (modalidad: ${dat.modalidad.toLowerCase()})` : ''}${periodo}.\n\n`
    + (dat.finalidad?.trim() || 'Se expide la presente a solicitud del interesado para los fines que estime convenientes.');
}

/* Contenido numerado de todas las pestañas del tipo, desde el número `inicio` */
export function previewContenido(tipo, dat, citar, inicio = 1) {
  let n = inicio;
  const partes = [];
  if (tipo === 'CST') {
    const texto = textoConstancia(dat);
    if (texto) partes.push(`<div class="py-4"><p class="whitespace-pre-line text-justify text-sm leading-loose">${citar(texto)}</p></div>`);
    return { html: partes.join(''), siguiente: n };
  }
  const fija = !!NUMERACION_FIJA[tipo];
  // Numeración fija: las subsecciones (nivel 2) toman «N.k» según las que se imprimen
  let principal = null, sub = 0;
  for (const tab of PLANTILLAS[tipo] || []) {
    for (const sec of tab.secciones) {
      if (fija && sec.tipo === 'titulo') { principal = (/^(\d+)\./.exec(sec.titulo) || [])[1] || null; sub = 0; }
      const numSub = fija && sec.nivel === 2 && !sec.intro && principal ? `${principal}.${sub + 1}` : null;
      const html = previewSeccion(sec, dat, citar, n, fija, numSub);
      if (html) { partes.push(html); if (numSub) sub++; if (!fija) n++; }
    }
  }
  return { html: partes.join(''), siguiente: fija ? NUMERACION_FIJA[tipo] : n };
}
