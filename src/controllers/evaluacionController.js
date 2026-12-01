// HU-5: Bandeja del revisor, evaluaciones y dictamen del comité.
// Las rutas siguen bajo /api/revisiones, pero en un archivo aparte de la HU-4.
import evaluacionRepository from '../repositories/EvaluacionRepository.js'

const RECOMENDACIONES_VALIDAS = ['Aceptar', 'Aceptar con observaciones', 'Rechazar']
const DECISIONES_VALIDAS = ['aceptado', 'rechazado']

function calcularPromedioPonderado(criterios, detalles) {
  let sumaPonderada = 0
  let sumaPesos = 0

  for (const crit of criterios) {
    const det = detalles.find((d) => Number(d.criterioId) === crit.id)
    if (det && det.puntaje !== '' && det.puntaje !== null && det.puntaje !== undefined) {
      sumaPonderada += Number(det.puntaje) * crit.peso
      sumaPesos += crit.peso
    }
  }

  if (sumaPesos === 0) return null
  return Number((sumaPonderada / sumaPesos).toFixed(1))
}

// GET /api/revisiones/mi-bandeja
export async function miBandeja(req, res) {
  const revisiones = await evaluacionRepository.listarAsignacionesPorRevisor(req.auth.id)
  const hoy = new Date().toISOString().slice(0, 10)

  const trabajos = revisiones.map((rev) => {
    const vencida = rev.estado === 'pendiente' && rev.fechaLimite < hoy
    let categoria = 'pendientes'
    let estadoEtiqueta = 'Revisión pendiente'
    let fechaTexto = `Vence el ${rev.fechaLimite}`

    if (rev.estado === 'entregada') {
      categoria = 'entregadas'
      estadoEtiqueta = 'Entregada'
      const rec = rev.evaluacion?.recomendacion ? ` · ${rev.evaluacion.recomendacion.toLowerCase()}` : ''
      fechaTexto = `Entregada${rec}`
    } else if (vencida) {
      categoria = 'vencidas'
      estadoEtiqueta = 'Vencida'
      fechaTexto = `Venció el ${rev.fechaLimite}`
    }

    return {
      asignacionId: rev.id,
      trabajoId: rev.trabajo.id,
      codigo: rev.trabajo.codigo,
      titulo: rev.trabajo.titulo,
      resumen: rev.trabajo.resumen,
      enlaceDocumento: rev.trabajo.enlaceDocumento,
      tema: rev.trabajo.eje.nombre,
      tipo: rev.trabajo.tipo.nombre,
      fecha: fechaTexto,
      fechaLimite: rev.fechaLimite,
      cierreEtapa: rev.trabajo.edicion.revisionFecha,
      cierreHora: rev.trabajo.edicion.revisionHora,
      estado: estadoEtiqueta,
      categoria,
      criterios: rev.trabajo.edicion.criterios,
      evaluacion: rev.evaluacion,
    }
  })

  const primeraEdicion = revisiones[0]?.trabajo?.edicion
  const cierreRevision = primeraEdicion?.revisionFecha
    ? `${primeraEdicion.revisionFecha}${primeraEdicion.revisionHora ? ` a las ${primeraEdicion.revisionHora}` : ''}`
    : ''

  res.json({ trabajos, cierreRevision })
}

// POST /api/revisiones/:asignacionId/evaluacion
export async function guardarEvaluacion(req, res) {
  const revision = await evaluacionRepository.obtenerAsignacionDetalle(req.params.asignacionId)
  if (!revision) {
    return res.status(404).json({ mensaje: 'La asignación de revisión no existe.' })
  }
  if (revision.revisorId !== req.auth.id) {
    return res.status(403).json({ mensaje: 'No tiene permisos para evaluar este trabajo.' })
  }
  if (revision.estado === 'entregada' || revision.evaluacion?.estado === 'entregada') {
    return res.status(400).json({ mensaje: 'Esta evaluación ya fue enviada y sellada; no admite cambios.' })
  }

  const { enviar = false, recomendacion = '', comentarioAutor = '', observacionComite = '', detalles = [] } = req.body
  const criterios = revision.trabajo.edicion.criterios

  const detallesLimpios = []
  for (const d of detalles) {
    if (d.puntaje === '' || d.puntaje === null || d.puntaje === undefined) continue
    const num = Number(d.puntaje)
    if (Number.isNaN(num) || num < 0 || num > 20) {
      return res.status(400).json({ mensaje: 'Cada puntaje debe estar entre 0 y 20.' })
    }
    detallesLimpios.push({
      criterioId: Number(d.criterioId),
      puntaje: num,
      comentario: d.comentario ?? '',
    })
  }

  if (enviar) {
    if (detallesLimpios.length < criterios.length) {
      return res.status(400).json({ mensaje: 'Debe calificar todos los criterios antes de enviar.' })
    }
    if (!RECOMENDACIONES_VALIDAS.includes(recomendacion)) {
      return res.status(400).json({ mensaje: 'Seleccione una recomendación válida.' })
    }
    if (!comentarioAutor.trim()) {
      return res.status(400).json({ mensaje: 'Los comentarios al autor son obligatorios.' })
    }
  } else if (recomendacion && !RECOMENDACIONES_VALIDAS.includes(recomendacion)) {
    return res.status(400).json({ mensaje: 'La recomendación indicada no es válida.' })
  }

  const promedioPonderado = calcularPromedioPonderado(criterios, detallesLimpios)

  const evaluacion = await evaluacionRepository.guardarEvaluacion({
    revisionId: revision.id,
    estado: enviar ? 'entregada' : 'borrador',
    recomendacion,
    comentarioAutor: comentarioAutor.trim(),
    observacionComite: observacionComite.trim(),
    promedioPonderado,
    detalles: detallesLimpios,
  })

  res.json(evaluacion)
}

// GET /api/revisiones/consolidado/:trabajoId
export async function obtenerConsolidado(req, res) {
  const trabajo = await evaluacionRepository.obtenerConsolidadoTrabajo(req.params.trabajoId)
  if (!trabajo) {
    return res.status(404).json({ mensaje: 'Trabajo no encontrado.' })
  }

  const criterios = trabajo.edicion.criterios
  const entregadas = trabajo.revisiones.filter((a) => a.estado === 'entregada' && a.evaluacion)

  const filasRevisores = trabajo.revisiones.map((rev, idx) => {
    const ev = rev.evaluacion
    const puntajesPorCriterio = {}
    if (ev) {
      for (const det of ev.detalles) {
        puntajesPorCriterio[det.criterioId] = det.puntaje
      }
    }
    return {
      asignacionId: rev.id,
      numero: idx + 1,
      revisorNombre: `${rev.revisor.nombres} ${rev.revisor.apellidos}`,
      estado: rev.estado,
      enviadaAt: ev?.enviadaAt ?? null,
      puntajesPorCriterio,
      promedioPonderado: ev?.promedioPonderado ?? null,
      recomendacion: ev?.recomendacion ?? null,
      comentarioAutor: ev?.comentarioAutor ?? '',
      observacionComite: ev?.observacionComite ?? '',
    }
  })

  const promediosValidos = entregadas
    .map((a) => a.evaluacion.promedioPonderado)
    .filter((p) => p !== null && p !== undefined)

  const promedioGeneral =
    promediosValidos.length > 0
      ? Number((promediosValidos.reduce((acc, v) => acc + v, 0) / promediosValidos.length).toFixed(1))
      : null

  const dispersion =
    promediosValidos.length >= 2
      ? Number((Math.max(...promediosValidos) - Math.min(...promediosValidos)).toFixed(1))
      : 0

  const promediosPorCriterio = {}
  for (const crit of criterios) {
    const vals = entregadas
      .map((a) => a.evaluacion.detalles.find((d) => d.criterioId === crit.id)?.puntaje)
      .filter((v) => v !== undefined)
    promediosPorCriterio[crit.id] =
      vals.length > 0 ? Number((vals.reduce((acc, v) => acc + v, 0) / vals.length).toFixed(1)) : null
  }

  const recomiendanAceptar = entregadas.filter(
    (a) => a.evaluacion.recomendacion === 'Aceptar' || a.evaluacion.recomendacion === 'Aceptar con observaciones'
  ).length
  const conObservaciones = entregadas.filter(
    (a) => a.evaluacion.recomendacion === 'Aceptar con observaciones'
  ).length

  const ultimaEntrega = entregadas
    .map((a) => a.evaluacion.enviadaAt)
    .filter(Boolean)
    .sort()
    .pop() ?? null

  const textoSugerido = filasRevisores
    .filter((r) => r.comentarioAutor)
    .map((r) => `Revisor ${r.numero}: ${r.comentarioAutor}`)
    .join('\n')

  const coautoresTexto = trabajo.coautores?.length
    ? trabajo.coautores.map((c) => c.nombre).join(', ')
    : ''

  res.json({
    trabajo: {
      id: trabajo.id,
      codigo: trabajo.codigo,
      titulo: trabajo.titulo,
      resumen: trabajo.resumen,
      enlaceDocumento: trabajo.enlaceDocumento,
      eje: trabajo.eje.nombre,
      tipo: trabajo.tipo.nombre,
      estado: trabajo.estado,
      autor: `${trabajo.autor.nombres} ${trabajo.autor.apellidos}`,
      coautores: coautoresTexto,
    },
    criterios,
    metricas: {
      totalAsignadas: trabajo.revisiones.length,
      totalEntregadas: entregadas.length,
      promedioGeneral,
      dispersion,
      recomiendanAceptar,
      conObservaciones,
      ultimaEntrega,
    },
    revisores: filasRevisores,
    promediosPorCriterio,
    textoSugerido,
    dictamen: trabajo.dictamen,
  })
}

// POST /api/revisiones/consolidado/:trabajoId/dictamen
export async function registrarDictamen(req, res) {
  const trabajo = await evaluacionRepository.obtenerConsolidadoTrabajo(req.params.trabajoId)
  if (!trabajo) {
    return res.status(404).json({ mensaje: 'Trabajo no encontrado.' })
  }
  if (trabajo.dictamen?.publicado) {
    return res.status(400).json({ mensaje: 'La decisión final ya fue publicada y no puede modificarse.' })
  }

  const { decision = '', retroalimentacion = '', publicar = false } = req.body
  const decisionNormalizada = decision.trim().toLowerCase()
  if (!DECISIONES_VALIDAS.includes(decisionNormalizada)) {
    return res.status(400).json({ mensaje: 'Debe seleccionar una decisión válida (aceptado o rechazado).' })
  }
  if (publicar && !retroalimentacion.trim()) {
    return res.status(400).json({ mensaje: 'Debe redactar la retroalimentación al autor antes de publicar.' })
  }

  const dictamen = await evaluacionRepository.registrarDictamen({
    trabajoId: trabajo.id,
    comiteId: req.auth.id,
    decision: decisionNormalizada,
    retroalimentacion: retroalimentacion.trim(),
    publicar: Boolean(publicar),
  })

  res.status(201).json(dictamen)
}