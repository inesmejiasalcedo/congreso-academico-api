// Rutas de criterios de evaluación (HU-2)
import { Router } from 'express'
import * as controller from '../controllers/criterioController.js'

const router = Router()

router.get('/', controller.listar)
router.post('/', controller.crear)
router.put('/:id', controller.actualizar)
router.delete('/:id', controller.eliminar)

export default router
