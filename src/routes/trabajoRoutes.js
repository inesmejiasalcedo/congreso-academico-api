
import { Router } from 'express'
import * as trabajo from '../controllers/trabajoController.js'
import { autenticar, permitirRoles } from '../middleware/autenticacion.js'

const router = Router()

// HU-3: Envío de trabajos académicos
router.use(autenticar)
router.use(permitirRoles('autor', 'ambos'))

router.get('/', trabajo.listar)
router.get('/:id', trabajo.obtener)
router.post('/', trabajo.crear)
router.put('/:id', trabajo.actualizar)
router.patch('/:id/enviar', trabajo.enviar)
router.patch('/:id/retirar', trabajo.retirar)

export default router
