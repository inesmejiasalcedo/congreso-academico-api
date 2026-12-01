// Rutas de la HU-4: Asignación de revisiones (solo el comité).
import { Router } from 'express'
import * as revision from '../controllers/revisionController.js'
import { autenticar, permitirRoles } from '../middleware/autenticacion.js'

const router = Router()

// Todo lo de esta HU lo hace el comité organizador.
router.use(autenticar)
router.use(permitirRoles('comite'))

router.get('/trabajos', revision.listarTrabajos) // trabajos para asignar
router.get('/', revision.listar)                 // seguimiento
router.post('/', revision.asignar)               // asignar revisores
router.patch('/:id/reasignar', revision.reasignar)
router.patch('/:id/retirar', revision.retirar)

export default router
