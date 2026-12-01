// Rutas de la edición (HU-2). Cada ruta une un verbo HTTP + una URL con una función del controlador.
import { Router } from 'express'
import * as edicionController from '../controllers/edicionController.js'

const router = Router()

router.get('/actual', edicionController.obtenerActual)
router.get('/:id/actividad', edicionController.obtenerActividad)
router.put('/:id', edicionController.actualizarDatos)
router.put('/:id/fechas', edicionController.actualizarFechas)
router.patch('/:id/estado', edicionController.cambiarEstado)

export default router
