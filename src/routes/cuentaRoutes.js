import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import * as cuenta from '../controllers/cuentaController.js'
import { autenticar, permitirRoles } from '../middleware/autenticacion.js'

const router = Router()
const limite = (limit) => rateLimit({
  windowMs: 15 * 60 * 1000,
  limit,
  standardHeaders: 'draft-7',
  legacyHeaders: false,
  message: { mensaje: 'Demasiadas solicitudes. Intente nuevamente en unos minutos.' },
})
const limiteLogin = limite(20)
const limiteCorreo = limite(8)

router.post('/auth/registro', limite(20), cuenta.registrar)
router.post('/auth/login', limiteLogin, cuenta.iniciarSesion)
router.post('/auth/logout', autenticar, cuenta.cerrarSesion)
router.post('/auth/recuperacion', limiteCorreo, cuenta.solicitarRecuperacion)
router.post('/auth/recuperacion/confirmar', limite(20), cuenta.recuperarContrasena)
router.post('/auth/invitaciones', autenticar, permitirRoles('comite'), limiteCorreo, cuenta.invitarComite)
router.post('/auth/invitaciones/aceptar', limite(20), cuenta.activarComite)
router.get('/mi-cuenta', autenticar, cuenta.miCuenta)
router.patch('/mi-cuenta', autenticar, cuenta.actualizarCuenta)
router.patch('/mi-cuenta/contrasena', autenticar, limiteLogin, cuenta.cambiarContrasena)
router.get('/usuarios', autenticar, permitirRoles('comite'), cuenta.listarRevisores)

export default router
