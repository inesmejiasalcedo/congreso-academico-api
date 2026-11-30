// Controlador de formatos: solo lectura (la lista del desplegable "Formato esperado").
import formatoRepository from '../repositories/FormatoRepository.js'

// GET /api/formatos
export async function listar(req, res) {
  res.json(await formatoRepository.findAll())
}
