// Controlador de ejes temáticos (crear, listar, editar y eliminar).
import ejeRepository from '../repositories/EjeRepository.js'
import edicionRepository from '../repositories/EdicionRepository.js'
import { textoVacio, nombreRepetido } from '../utils/validaciones.js'

// Revisa los datos del formulario. Devuelve un mensaje de error o "" si todo está bien.
function revisar(datos, ejesDeLaEdicion, idActual = null) {
  if (textoVacio(datos.nombre)) return 'Ingrese el nombre del eje.'
  if (nombreRepetido(ejesDeLaEdicion, datos.nombre, idActual)) return 'Ya existe un eje con ese nombre.'
  if (!Number.isInteger(Number(datos.trabajos)) || Number(datos.trabajos) < 0) return 'Los trabajos deben ser 0 o más.'
  return ''
}

function limpiar(datos) {
  return {
    nombre: datos.nombre.trim(),
    descripcion: (datos.descripcion ?? '').trim(),
    responsable: (datos.responsable ?? '').trim(),
    trabajos: Number(datos.trabajos ?? 0),
  }
}

// GET /api/ejes?edicionId=1
export async function listar(req, res) {
  // El edicionId llega como texto en la URL, por eso se convierte a número
  const where = req.query.edicionId ? { edicionId: Number(req.query.edicionId) } : {}
  res.json(await ejeRepository.findAll(where))
}

// POST /api/ejes   (en el body va edicionId)
export async function crear(req, res) {
  const datos = { trabajos: 0, ...req.body }
  const edicion = await edicionRepository.findOne(datos.edicionId)
  if (!edicion) return res.status(400).json({ mensaje: 'La edición indicada no existe.' })

  const ejes = await ejeRepository.findAll({ edicionId: edicion.id })
  const error = revisar(datos, ejes)
  if (error) return res.status(400).json({ mensaje: error })

  const eje = await ejeRepository.create({ ...limpiar(datos), edicionId: edicion.id })
  res.status(201).json(eje)
}

// PUT /api/ejes/:id
export async function actualizar(req, res) {
  const actual = await ejeRepository.findOne(req.params.id)
  if (!actual) return res.status(404).json({ mensaje: 'El eje no existe.' })

  const datos = { trabajos: actual.trabajos, ...req.body }
  const ejes = await ejeRepository.findAll({ edicionId: actual.edicionId })
  const error = revisar(datos, ejes, actual.id)
  if (error) return res.status(400).json({ mensaje: error })

  res.json(await ejeRepository.update(actual.id, limpiar(datos)))
}

// DELETE /api/ejes/:id
// Regla: un eje con trabajos recibidos no se puede eliminar.
export async function eliminar(req, res) {
  const eje = await ejeRepository.findOne(req.params.id)
  if (!eje) return res.status(404).json({ mensaje: 'El eje no existe.' })
  // Se revisa el contador del eje y también los trabajos reales de la HU-3
  const trabajosReales = await ejeRepository.contarTrabajos(eje.id)
  if (eje.trabajos > 0 || trabajosReales > 0) {
    return res.status(409).json({ mensaje: 'No se puede eliminar un eje con trabajos recibidos.' })
  }
  await ejeRepository.remove(eje.id)
  res.status(204).end()
}
