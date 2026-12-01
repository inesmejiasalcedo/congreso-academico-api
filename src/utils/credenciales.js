import { createHash, randomBytes, scrypt, timingSafeEqual } from 'node:crypto'
import { promisify } from 'node:util'

const derivar = promisify(scrypt)
const correoInstitucional = /^[^\s@]+@(aloe\.)?ulima\.edu\.pe$/i

export function limpiar(valor) {
  return typeof valor === 'string' ? valor.trim() : ''
}

export function normalizarCorreo(valor) {
  return limpiar(valor).toLowerCase()
}

export function correoValido(correo) {
  return correo.length <= 254 && correoInstitucional.test(correo)
}

export function contrasenaValida(valor) {
  return typeof valor === 'string' && valor.length >= 8 && valor.length <= 128
    && /[A-Z]/.test(valor) && /\d/.test(valor)
}

export async function hashContrasena(contrasena) {
  const sal = randomBytes(16).toString('hex')
  const hash = await derivar(contrasena, sal, 64)
  return `${sal}:${hash.toString('hex')}`
}

export async function verificarContrasena(contrasena, almacenado) {
  if (typeof contrasena !== 'string' || contrasena.length > 128) return false
  const [sal, hash] = (almacenado ?? '').split(':')
  // Calcula también para correos desconocidos para aproximar el tiempo de respuesta.
  const derivada = await derivar(contrasena, sal || 'consulta-sin-usuario', 64)
  const esperado = Buffer.from(hash || '', 'hex')
  return esperado.length === derivada.length && timingSafeEqual(esperado, derivada)
}

export function crearToken() {
  return randomBytes(32).toString('base64url')
}

export function hashToken(token) {
  return createHash('sha256').update(token).digest('hex')
}

export function tokenValido(token) {
  return typeof token === 'string' && /^[\w-]{43}$/.test(token)
}
