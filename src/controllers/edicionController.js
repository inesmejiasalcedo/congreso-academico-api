// Controlador de la edición: recibe la petición, revisa los datos,
// llama al repositorio y responde con JSON.
import edicionRepository from '../repositories/EdicionRepository.js'
import { textoVacio, horaValida, fechaValida } from '../utils/validaciones.js'

// GET /api/ediciones/actual
// Devuelve la edición vigente con sus ejes, tipos de trabajo y criterios.
export async function obtenerActual(req, res) {
  const edicion = await edicionRepository.findActual()
  if (!edicion) {
    return res.status(404).json({ mensaje: 'Todavía no hay una edición registrada.' })
  }
  res.json(edicion)
}

// GET /api/ediciones/:id/actividad
// Devuelve los números reales de la edición: trabajos recibidos, borradores,
// enviados, revisores registrados y cuántos trabajos tiene cada eje.
export async function obtenerActividad(req, res) {
  const edicion = await edicionRepository.findOne(req.params.id)
  if (!edicion) return res.status(404).json({ mensaje: 'La edición no existe.' })
  res.json(await edicionRepository.contarActividad(edicion.id))
}

// PUT /api/ediciones/:id
// Guarda los datos generales: nombre, año, sede y descripción.
export async function actualizarDatos(req, res) {
  const { nombre, anio, sede, descripcion = '' } = req.body

  if (textoVacio(nombre)) return res.status(400).json({ mensaje: 'Ingrese el nombre de la edición.' })
  if (!/^\d{4}$/.test(String(anio ?? ''))) return res.status(400).json({ mensaje: 'Ingrese un año de 4 dígitos.' })
  if (textoVacio(sede)) return res.status(400).json({ mensaje: 'Ingrese la sede.' })
  if (String(descripcion).length > 400) return res.status(400).json({ mensaje: 'La descripción tiene más de 400 caracteres.' })

  const edicion = await edicionRepository.update(req.params.id, {
    nombre: nombre.trim(),
    anio: Number(anio),
    sede: sede.trim(),
    descripcion: String(descripcion).trim(),
  })
  if (!edicion) return res.status(404).json({ mensaje: 'La edición no existe.' })
  res.json(edicion)
}

// PUT /api/ediciones/:id/fechas
// Guarda el cronograma. Las 3 fechas deben ir en orden: recepción, revisión y publicación.
export async function actualizarFechas(req, res) {
  const { recepcion, revision, publicacion } = req.body
  const etapas = [recepcion, revision, publicacion]

  const completas = etapas.every((e) => e && fechaValida(e.fecha) && horaValida(e.hora))
  if (!completas) {
    return res.status(400).json({ mensaje: 'Cada etapa necesita una fecha (AAAA-MM-DD) y una hora (HH:MM).' })
  }

  // Juntamos fecha y hora en un texto como "2026-09-30T23:59" para poder compararlas
  const rec = recepcion.fecha + 'T' + recepcion.hora
  const rev = revision.fecha + 'T' + revision.hora
  const pub = publicacion.fecha + 'T' + publicacion.hora
  if (!(rec < rev && rev < pub)) {
    return res.status(400).json({ mensaje: 'Las fechas deben ser consecutivas: recepción, revisión y publicación.' })
  }

  const edicion = await edicionRepository.update(req.params.id, {
    recepcionFecha: recepcion.fecha,
    recepcionHora: recepcion.hora,
    revisionFecha: revision.fecha,
    revisionHora: revision.hora,
    publicacionFecha: publicacion.fecha,
    publicacionHora: publicacion.hora,
  })
  if (!edicion) return res.status(404).json({ mensaje: 'La edición no existe.' })
  res.json(edicion)
}

// PATCH /api/ediciones/:id/estado
// Cierra la recepción de trabajos: la edición pasa de "abierta" a "revision".
export async function cambiarEstado(req, res) {
  const { estado } = req.body
  if (estado !== 'revision') {
    return res.status(400).json({ mensaje: 'Solo se puede cambiar el estado a "revision".' })
  }

  const actual = await edicionRepository.findOne(req.params.id)
  if (!actual) return res.status(404).json({ mensaje: 'La edición no existe.' })
  if (actual.estado === 'revision') {
    return res.status(409).json({ mensaje: 'La recepción ya estaba cerrada.' })
  }

  const edicion = await edicionRepository.update(req.params.id, { estado })
  res.json(edicion)
}
