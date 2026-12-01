import prisma from '../config/prisma.js'
import { hashToken, tokenValido } from '../utils/credenciales.js'

export async function autenticar(req, res, next) {
  const token = req.get('Authorization')?.match(/^Bearer (.+)$/i)?.[1]
  if (!tokenValido(token)) return res.status(401).json({ mensaje: 'Ingrese a su cuenta.' })
  const sesion = await prisma.sesionUsuario.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { usuario: { select: { id: true, correo: true, rol: true } } },
  })
  if (!sesion || sesion.expiraAt <= new Date()) {
    return res.status(401).json({ mensaje: 'La sesión ya no está activa. Inicie sesión nuevamente.' })
  }
  req.auth = { ...sesion.usuario, sesionId: sesion.id }
  return next()
}

export function permitirRoles(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.auth?.rol)) {
      return res.status(403).json({ mensaje: 'No tiene permiso para realizar esta acción.' })
    }
    return next()
  }
}
