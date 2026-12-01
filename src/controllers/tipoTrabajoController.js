// Controlador de tipos de trabajo (crear, listar, editar y eliminar).
import tipoTrabajoRepository from '../repositories/TipoTrabajoRepository.js'
import edicionRepository from '../repositories/EdicionRepository.js'
import { textoVacio, nombreRepetido, numeroDe } from '../utils/validaciones.js'

function revisar(datos, tiposDeLaEdicion, idActual = null) {
  if (textoVacio(datos.nombre)) return 'Ingrese el nombre del tipo.'
  if (nombreRepetido(tiposDeLaEdicion, datos.nombre, idActual)) return 'Ya existe un tipo con ese nombre.'
  if (numeroDe(datos.extension) <= 0) return 'La extensión debe ser mayor a cero.'
  if (textoVacio(datos.formato)) return 'Elija un formato.'
  if (datos.coautores && !(Number(datos.maxCoautores) >= 1)) return 'Debe ser al menos 1 coautor.'
  return ''
}

function limpiar(datos) {
  const coautores = Boolean(datos.coautores)
  return {
    nombre: datos.nombre.trim(),
    extension: datos.extension.trim(),
    formato: datos.formato,
    coautores,
    maxCoautores: coautores ? Number(datos.maxCoautores) : 0,
  }
}

// GET /api/tipos-trabajo?edicionId=1
export async function listar(req, res) {
  // El edicionId llega como texto en la URL, por eso se convierte a número
  const where = req.query.edicionId ? { edicionId: Number(req.query.edicionId) } : {}
  res.json(await tipoTrabajoRepository.findAll(where))
}

// POST /api/tipos-trabajo
export async function crear(req, res) {
  const edicion = await edicionRepository.findOne(req.body.edicionId)
  if (!edicion) return res.status(400).json({ mensaje: 'La edición indicada no existe.' })

  const tipos = await tipoTrabajoRepository.findAll({ edicionId: edicion.id })
  const error = revisar(req.body, tipos)
  if (error) return res.status(400).json({ mensaje: error })

  const tipo = await tipoTrabajoRepository.create({ ...limpiar(req.body), edicionId: edicion.id })
  res.status(201).json(tipo)
}

// PUT /api/tipos-trabajo/:id
export async function actualizar(req, res) {
  const actual = await tipoTrabajoRepository.findOne(req.params.id)
  if (!actual) return res.status(404).json({ mensaje: 'El tipo de trabajo no existe.' })

  const tipos = await tipoTrabajoRepository.findAll({ edicionId: actual.edicionId })
  const error = revisar(req.body, tipos, actual.id)
  if (error) return res.status(400).json({ mensaje: error })

  res.json(await tipoTrabajoRepository.update(actual.id, limpiar(req.body)))
}

// DELETE /api/tipos-trabajo/:id
// Regla: un tipo que ya usan trabajos de la HU-3 no se puede eliminar.
export async function eliminar(req, res) {
  const tipo = await tipoTrabajoRepository.findOne(req.params.id)
  if (!tipo) return res.status(404).json({ mensaje: 'El tipo de trabajo no existe.' })
  if ((await tipoTrabajoRepository.contarTrabajos(tipo.id)) > 0) {
    return res.status(409).json({ mensaje: 'No se puede eliminar un tipo con trabajos registrados.' })
  }
  await tipoTrabajoRepository.remove(tipo.id)
  res.status(204).end()
}
