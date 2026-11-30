// Controlador de criterios de evaluación (crear, listar, editar y eliminar).
import criterioRepository from '../repositories/CriterioRepository.js'
import edicionRepository from '../repositories/EdicionRepository.js'
import { textoVacio, nombreRepetido } from '../utils/validaciones.js'

function revisar(datos, criteriosDeLaEdicion, idActual = null) {
  if (textoVacio(datos.nombre)) return 'Ingrese el nombre del criterio.'
  if (nombreRepetido(criteriosDeLaEdicion, datos.nombre, idActual)) return 'Ya existe un criterio con ese nombre.'
  const peso = Number(datos.peso)
  if (!Number.isInteger(peso) || peso < 1 || peso > 100) return 'El peso debe estar entre 1 y 100.'
  return ''
}

function limpiar(datos) {
  return {
    nombre: datos.nombre.trim(),
    descripcion: (datos.descripcion ?? '').trim(),
    peso: Number(datos.peso),
  }
}

// GET /api/criterios?edicionId=1
export async function listar(req, res) {
  // El edicionId llega como texto en la URL, por eso se convierte a número
  const where = req.query.edicionId ? { edicionId: Number(req.query.edicionId) } : {}
  res.json(await criterioRepository.findAll(where))
}

// POST /api/criterios
export async function crear(req, res) {
  const edicion = await edicionRepository.findOne(req.body.edicionId)
  if (!edicion) return res.status(400).json({ mensaje: 'La edición indicada no existe.' })

  const criterios = await criterioRepository.findAll({ edicionId: edicion.id })
  const error = revisar(req.body, criterios)
  if (error) return res.status(400).json({ mensaje: error })

  const criterio = await criterioRepository.create({ ...limpiar(req.body), edicionId: edicion.id })
  res.status(201).json(criterio)
}

// PUT /api/criterios/:id
export async function actualizar(req, res) {
  const actual = await criterioRepository.findOne(req.params.id)
  if (!actual) return res.status(404).json({ mensaje: 'El criterio no existe.' })

  const criterios = await criterioRepository.findAll({ edicionId: actual.edicionId })
  const error = revisar(req.body, criterios, actual.id)
  if (error) return res.status(400).json({ mensaje: error })

  res.json(await criterioRepository.update(actual.id, limpiar(req.body)))
}

// DELETE /api/criterios/:id
export async function eliminar(req, res) {
  const borrado = await criterioRepository.remove(req.params.id)
  if (!borrado) return res.status(404).json({ mensaje: 'El criterio no existe.' })
  res.status(204).end()
}
