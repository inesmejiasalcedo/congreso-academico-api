// Rutas de la HU-5. Se montan en /api/revisiones ANTES que las de la HU-4,
// así el revisor puede entrar a su bandeja (la HU-4 solo deja pasar al comité).
import { Router } from 'express'
import * as controller from '../controllers/evaluacionController.js'
import { autenticar, permitirRoles } from '../middleware/autenticacion.js'

const router = Router()

// Vistas 5.1 y 5.2: Revisor
router.get('/mi-bandeja', autenticar, permitirRoles('revisor', 'ambos'), controller.miBandeja)
router.post('/:asignacionId/evaluacion', autenticar, permitirRoles('revisor', 'ambos'), controller.guardarEvaluacion)

// Vistas 5.3 y 5.4: Comité organizador
router.get('/consolidado/:trabajoId', autenticar, permitirRoles('comite'), controller.obtenerConsolidado)
router.post('/consolidado/:trabajoId/dictamen', autenticar, permitirRoles('comite'), controller.registrarDictamen)

export default router