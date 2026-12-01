
import { randomUUID } from 'node:crypto'
import trabajoRepository from '../repositories/TrabajoRepository.js'
import edicionRepository from '../repositories/EdicionRepository.js'

// Comprueba si la recepción sigue abierta.
function recepcionAbierta(edicion) {
  if (!edicion || edicion.estado !== 'abierta') return false
  if (!edicion.recepcionFecha || !edicion.recepcionHora) return false

  const ahora = new Intl.DateTimeFormat('sv-SE', {
    timeZone: 'America/Lima',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).format(new Date()).replace(' ', 'T')

  const limite = edicion.recepcionFecha + 'T' + edicion.recepcionHora
  return ahora <= limite
}

// Valida los datos del trabajo.
function revisar(datos, edicion, correoAutor) {
  if (!datos.titulo?.trim()) return 'Ingrese el título del trabajo.'
  if (!datos.resumen?.trim()) return 'Ingrese el resumen.'
  if (!datos.palabrasClave?.trim()) return 'Ingrese las palabras clave.'
  if (!datos.enlaceDocumento?.trim()) return 'Ingrese el enlace del documento.'

  try {
    const url = new URL(datos.enlaceDocumento)
    if (!['http:', 'https:'].includes(url.protocol)) {
      return 'Ingrese un enlace válido.'
    }
  } catch {
    return 'Ingrese un enlace válido.'
  }

  const eje = edicion.ejes.find(e => e.id === Number(datos.ejeId))
  if (!eje) return 'Seleccione un eje temático válido.'

  const tipo = edicion.tipos.find(t => t.id === Number(datos.tipoId))
  if (!tipo) return 'Seleccione un tipo de trabajo válido.'

  if (!Array.isArray(datos.coautores)) {
    return 'La lista de coautores no es válida.'
  }

  if (!tipo.coautores && datos.coautores.length > 0) {
    return 'Este tipo de trabajo no permite coautores.'
  }

  if (datos.coautores.length > tipo.maxCoautores) {
    return 'Se superó el número máximo de coautores.'
  }

  for (const coautor of datos.coautores) {
    if (!coautor.nombre?.trim()) {
      return 'Ingrese el nombre del coautor.'
    }

    if (!coautor.institucion?.trim()) {
      return 'Ingrese la institución del coautor.'
    }

    const correo = coautor.correo?.trim()
    if (!correo || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(correo)) {
      return 'Ingrese un correo válido para el coautor.'
    }
  }

  // El contacto debe ser el autor principal o uno de sus coautores.
  const contacto = (
    datos.correoCorrespondencia || correoAutor
  ).trim().toLowerCase()

  const correos = [
    correoAutor.toLowerCase(),
    ...datos.coautores.map(c => c.correo.trim().toLowerCase()),
  ]

  if (!correos.includes(contacto)) {
    return 'El contacto de correspondencia debe ser uno de los autores.'
  }

  return ''
}

// Prepara los datos para Prisma.
function limpiar(datos) {
  return {
    titulo: datos.titulo.trim(),
    resumen: datos.resumen.trim(),
    palabrasClave: datos.palabrasClave.trim(),
    enlaceDocumento: datos.enlaceDocumento.trim(),
    ejeId: Number(datos.ejeId),
    tipoId: Number(datos.tipoId),
  }
}

function limpiarCoautores(coautores) {
  return coautores.map(c => ({
    nombre: c.nombre.trim(),
    correo: c.correo.trim().toLowerCase(),
    institucion: c.institucion.trim(),
  }))
}

// GET /api/trabajos
export async function listar(req, res) {
  const trabajos = await trabajoRepository.misTrabajos(
    req.auth.id,
    req.auth.correo
  )

  if (req.query.estado) {
    return res.json(
      trabajos.filter(t => t.estado === req.query.estado)
    )
  }

  res.json(trabajos)
}

// GET /api/trabajos/:id
export async function obtener(req, res) {
  const id = Number(req.params.id)

  if (!Number.isInteger(id) || id <= 0) {
    return res.status(400).json({
      mensaje: 'Código de trabajo inválido.',
    })
  }

  const trabajo = await trabajoRepository.buscarDetalle(id)

  if (!trabajo) {
    return res.status(404).json({
      mensaje: 'El trabajo no existe.',
    })
  }

  const esAutor = trabajo.autorId === req.auth.id
  const esCoautor = trabajo.coautores.some(
    c => c.correo.toLowerCase() === req.auth.correo.toLowerCase()
  )

  if (!esAutor && !esCoautor) {
    return res.status(403).json({
      mensaje: 'No tiene acceso a este trabajo.',
    })
  }

  res.json(trabajo)
}

// POST /api/trabajos
export async function crear(req, res) {
  const edicion = await edicionRepository.findActual()

  if (!recepcionAbierta(edicion)) {
    return res.status(409).json({
      mensaje: 'La recepción de trabajos está cerrada.',
    })
  }

  const datos = {
    ...req.body,
    coautores: req.body?.coautores ?? [],
  }

  const error = revisar(datos, edicion, req.auth.correo)

  if (error) {
    return res.status(400).json({ mensaje: error })
  }

  const trabajo = await trabajoRepository.create({
    codigo: 'TRA-' + randomUUID().slice(0, 12).toUpperCase(),
    ...limpiar(datos),
    correoCorrespondencia: (
      datos.correoCorrespondencia || req.auth.correo
    ).trim().toLowerCase(),
    estado: 'borrador',
    autorId: req.auth.id,
    edicionId: edicion.id,
    coautores: {
      create: limpiarCoautores(datos.coautores),
    },
  })

  res.status(201).json(
    await trabajoRepository.buscarDetalle(trabajo.id)
  )
}

// PUT /api/trabajos/:id
export async function actualizar(req, res) {
  const trabajo = await trabajoRepository.buscarDetalle(req.params.id)

  if (!trabajo) {
    return res.status(404).json({
      mensaje: 'El trabajo no existe.',
    })
  }

  if (trabajo.autorId !== req.auth.id) {
    return res.status(403).json({
      mensaje: 'Solo el autor puede editar el trabajo.',
    })
  }

  if (!['borrador', 'enviado'].includes(trabajo.estado)) {
    return res.status(409).json({
      mensaje: 'Este trabajo ya no se puede editar.',
    })
  }

  const edicion = await edicionRepository.findOne(trabajo.edicionId)

  if (!recepcionAbierta(edicion)) {
    return res.status(409).json({
      mensaje: 'La recepción de trabajos está cerrada.',
    })
  }

  const configuracion = await edicionRepository.findActual()

  if (!configuracion || configuracion.id !== edicion.id) {
    return res.status(409).json({
      mensaje: 'Esta edición ya no está vigente.',
    })
  }

  const datos = {
    ...trabajo,
    ...req.body,
    coautores: req.body?.coautores ?? trabajo.coautores,
  }

  const error = revisar(datos, configuracion, req.auth.correo)

  if (error) {
    return res.status(400).json({ mensaje: error })
  }

  await trabajoRepository.update(trabajo.id, {
    ...limpiar(datos),
    correoCorrespondencia: (
      datos.correoCorrespondencia || req.auth.correo
    ).trim().toLowerCase(),
    coautores: {
      deleteMany: {},
      create: limpiarCoautores(datos.coautores),
    },
  })

  res.json(await trabajoRepository.buscarDetalle(trabajo.id))
}

// PATCH /api/trabajos/:id/enviar
export async function enviar(req, res) {
  const trabajo = await trabajoRepository.buscarDetalle(req.params.id)

  if (!trabajo) {
    return res.status(404).json({
      mensaje: 'El trabajo no existe.',
    })
  }

  if (trabajo.autorId !== req.auth.id) {
    return res.status(403).json({
      mensaje: 'Solo el autor puede enviar el trabajo.',
    })
  }

  if (trabajo.estado !== 'borrador') {
    return res.status(409).json({
      mensaje: 'El trabajo ya fue enviado o procesado.',
    })
  }

  const edicion = await edicionRepository.findOne(trabajo.edicionId)

  if (!recepcionAbierta(edicion)) {
    return res.status(409).json({
      mensaje: 'La recepción de trabajos está cerrada.',
    })
  }

  const actualizado = await trabajoRepository.update(trabajo.id, {
    estado: 'enviado',
  })

  res.json(actualizado)
}

// PATCH /api/trabajos/:id/retirar
export async function retirar(req, res) {
  const trabajo = await trabajoRepository.buscarDetalle(req.params.id)

  if (!trabajo) {
    return res.status(404).json({
      mensaje: 'El trabajo no existe.',
    })
  }

  if (trabajo.autorId !== req.auth.id) {
    return res.status(403).json({
      mensaje: 'Solo el autor puede retirar el trabajo.',
    })
  }

  if (!['borrador', 'enviado'].includes(trabajo.estado)) {
    return res.status(409).json({
      mensaje: 'Este trabajo ya no se puede retirar.',
    })
  }

  const edicion = await edicionRepository.findOne(trabajo.edicionId)

  if (!recepcionAbierta(edicion)) {
    return res.status(409).json({
      mensaje: 'La recepción de trabajos está cerrada.',
    })
  }

  const actualizado = await trabajoRepository.update(trabajo.id, {
    estado: 'retirado',
  })

  res.json(actualizado)
}
