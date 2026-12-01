// Controlador de la HU-4: el comité asigna, reasigna y retira revisores.
// Reglas de conflicto (acordadas con el equipo):
//   - Coautoría (bloquea): el revisor es el autor del trabajo (mismo id) o su
//     correo coincide con el de un coautor.
//   - Misma institución (advertencia): la institución del revisor es la misma
//     que la del autor; solo se permite si el comité lo autoriza.
//   - De 2 a 3 revisores por trabajo.
import prisma from '../config/prisma.js'
import revisionRepository from '../repositories/RevisionRepository.js'
import { textoVacio, fechaValida } from '../utils/validaciones.js'

const MINIMO_REVISORES = 2
const MAXIMO_REVISORES = 3

// Estados del trabajo con los que se puede trabajar en asignación.
const ASIGNABLES = ['enviado', 'en_revision']

// Normaliza un texto para comparar correos e instituciones.
function norm(texto) {
  return (texto ?? '').trim().toLowerCase()
}

// Trae el trabajo con su autor y coautores (lo que se usa para los conflictos).
async function trabajoConAutor(id) {
  const numero = Number(id)
  if (!Number.isInteger(numero) || numero <= 0) return null
  return await prisma.trabajo.findUnique({
    where: { id: numero },
    include: {
      autor: { select: { id: true, nombres: true, apellidos: true, correo: true, institucion: true } },
      coautores: { select: { nombre: true, correo: true, institucion: true } },
      eje: true,
    },
  })
}

// Devuelve el tipo de conflicto de un revisor con un trabajo.
function tipoDeConflicto(revisor, trabajo) {
  const correoRev = norm(revisor.correo)
  const esAutor = revisor.id === trabajo.autorId
  const esCoautor = trabajo.coautores.some((c) => norm(c.correo) === correoRev)
  if (esAutor || esCoautor) return 'coautor'
  if (norm(revisor.institucion) === norm(trabajo.autor.institucion)) return 'institucion'
  return 'ninguno'
}

// GET /api/revisiones/trabajos
// Lista para el comité: trabajos asignables con su autor, coautores y revisiones.
export async function listarTrabajos(req, res) {
  const trabajos = await prisma.trabajo.findMany({
    where: { estado: { in: ASIGNABLES } },
    include: {
      autor: { select: { id: true, nombres: true, apellidos: true, correo: true, institucion: true } },
      coautores: { select: { nombre: true, correo: true, institucion: true } },
      eje: true,
      tipo: true,
      revisiones: {
        include: { revisor: { select: { id: true, nombres: true, apellidos: true, correo: true, institucion: true } } },
      },
    },
    orderBy: { id: 'asc' },
  })
  res.json(trabajos)
}

// GET /api/revisiones
// Todas las revisiones con su trabajo y revisor (vista de Seguimiento).
export async function listar(req, res) {
  res.json(await revisionRepository.conDetalle())
}

// POST /api/revisiones
// body: { trabajoId, revisorIds: [], fechaLimite, permitirInstitucion }
export async function asignar(req, res) {
  const { trabajoId, revisorIds, fechaLimite, permitirInstitucion } = req.body

  if (!Array.isArray(revisorIds) || revisorIds.length === 0) {
    return res.status(400).json({ mensaje: 'Seleccione al menos un revisor.' })
  }
  if (!fechaValida(fechaLimite)) {
    return res.status(400).json({ mensaje: 'Indique una fecha límite válida (AAAA-MM-DD).' })
  }

  const trabajo = await trabajoConAutor(trabajoId)
  if (!trabajo) return res.status(404).json({ mensaje: 'El trabajo no existe.' })
  if (!ASIGNABLES.includes(trabajo.estado)) {
    return res.status(409).json({ mensaje: 'El trabajo no admite asignación de revisores en su estado actual.' })
  }

  // Revisiones que ya tiene el trabajo
  const existentes = await revisionRepository.deTrabajo(trabajo.id)
  const yaAsignados = existentes.map((r) => r.revisorId)

  // Revisores nuevos (sin repetir y sin los que ya están)
  const nuevosIds = [...new Set(revisorIds.map(Number))].filter((id) => !yaAsignados.includes(id))
  if (nuevosIds.length === 0) {
    return res.status(400).json({ mensaje: 'Los revisores elegidos ya están asignados a este trabajo.' })
  }
  if (existentes.length + nuevosIds.length > MAXIMO_REVISORES) {
    return res.status(409).json({ mensaje: `El trabajo superaría el máximo de ${MAXIMO_REVISORES} revisores.` })
  }
  if (existentes.length + nuevosIds.length < MINIMO_REVISORES) {
    return res.status(400).json({ mensaje: `Cada trabajo necesita al menos ${MINIMO_REVISORES} revisores.` })
  }

  // Trae a los revisores elegidos
  const revisores = await prisma.usuario.findMany({
    where: { id: { in: nuevosIds } },
    select: { id: true, nombres: true, apellidos: true, correo: true, institucion: true, rol: true },
  })
  if (revisores.length !== nuevosIds.length) {
    return res.status(400).json({ mensaje: 'Alguno de los revisores no existe.' })
  }

  // Valida rol y conflictos de cada revisor
  for (const revisor of revisores) {
    if (!['revisor', 'ambos'].includes(revisor.rol)) {
      return res.status(400).json({ mensaje: `${revisor.nombres} ${revisor.apellidos} no tiene rol de revisor.` })
    }
    const conflicto = tipoDeConflicto(revisor, trabajo)
    if (conflicto === 'coautor') {
      return res.status(409).json({ mensaje: `No se puede asignar a ${revisor.nombres} ${revisor.apellidos}: es autor o coautor del trabajo.` })
    }
    if (conflicto === 'institucion' && !permitirInstitucion) {
      return res.status(409).json({ mensaje: `${revisor.nombres} ${revisor.apellidos} es de la misma institución del autor. Confirme para asignar de todos modos.` })
    }
  }

  // Crea las revisiones y pone el trabajo "en_revision"
  await prisma.revision.createMany({
    data: nuevosIds.map((revisorId) => ({ trabajoId: trabajo.id, revisorId, fechaLimite, estado: 'pendiente' })),
  })
  if (trabajo.estado === 'enviado') {
    await prisma.trabajo.update({ where: { id: trabajo.id }, data: { estado: 'en_revision' } })
  }

  res.status(201).json(await revisionRepository.deTrabajo(trabajo.id))
}

// PATCH /api/revisiones/:id/reasignar
// body: { nuevoRevisorId, fechaLimite, motivo }
export async function reasignar(req, res) {
  const revision = await revisionRepository.findOne(req.params.id)
  if (!revision) return res.status(404).json({ mensaje: 'La revisión no existe.' })

  const { nuevoRevisorId, fechaLimite, motivo } = req.body
  if (textoVacio(motivo) || motivo.trim().length < 10) {
    return res.status(400).json({ mensaje: 'Registre el motivo (mínimo 10 caracteres).' })
  }
  if (!fechaValida(fechaLimite)) {
    return res.status(400).json({ mensaje: 'Indique una fecha límite válida (AAAA-MM-DD).' })
  }

  const trabajo = await trabajoConAutor(revision.trabajoId)
  if (!trabajo) return res.status(404).json({ mensaje: 'El trabajo no existe.' })

  const nuevo = await prisma.usuario.findUnique({
    where: { id: Number(nuevoRevisorId) },
    select: { id: true, nombres: true, apellidos: true, correo: true, institucion: true, rol: true },
  })
  if (!nuevo) return res.status(400).json({ mensaje: 'El nuevo revisor no existe.' })
  if (!['revisor', 'ambos'].includes(nuevo.rol)) {
    return res.status(400).json({ mensaje: 'El usuario elegido no tiene rol de revisor.' })
  }

  // No puede ya estar asignado a ese trabajo
  const existentes = await revisionRepository.deTrabajo(trabajo.id)
  if (existentes.some((r) => r.revisorId === nuevo.id && r.id !== revision.id)) {
    return res.status(409).json({ mensaje: 'Ese revisor ya está asignado al trabajo.' })
  }
  const conflicto = tipoDeConflicto(nuevo, trabajo)
  if (conflicto === 'coautor') {
    return res.status(409).json({ mensaje: 'No se puede asignar a un autor o coautor del trabajo.' })
  }
  if (conflicto === 'institucion' && !req.body.permitirInstitucion) {
    return res.status(409).json({ mensaje: 'El revisor es de la misma institución del autor. Confirme para asignar de todos modos.' })
  }

  const actualizada = await revisionRepository.update(revision.id, {
    revisorId: nuevo.id,
    fechaLimite,
    estado: 'pendiente',
    motivo: motivo.trim(),
  })
  res.json(actualizada)
}

// PATCH /api/revisiones/:id/retirar
// body: { motivo }
export async function retirar(req, res) {
  const revision = await revisionRepository.findOne(req.params.id)
  if (!revision) return res.status(404).json({ mensaje: 'La revisión no existe.' })

  const { motivo } = req.body
  if (textoVacio(motivo) || motivo.trim().length < 10) {
    return res.status(400).json({ mensaje: 'Registre el motivo (mínimo 10 caracteres).' })
  }

  await revisionRepository.remove(revision.id)

  // Si el trabajo se queda sin revisiones, vuelve a "enviado".
  const quedan = await revisionRepository.deTrabajo(revision.trabajoId)
  if (quedan.length === 0) {
    const trabajo = await prisma.trabajo.findUnique({ where: { id: revision.trabajoId } })
    if (trabajo && trabajo.estado === 'en_revision') {
      await prisma.trabajo.update({ where: { id: trabajo.id }, data: { estado: 'enviado' } })
    }
  }
  res.status(204).end()
}
