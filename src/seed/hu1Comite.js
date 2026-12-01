import usuarios from '../repositories/UsuarioRepository.js'
import { contrasenaValida, correoValido, hashContrasena, normalizarCorreo } from '../utils/credenciales.js'

export default async function crearComiteInicial() {
  const correo = normalizarCorreo(process.env.HU1_COMITE_EMAIL)
  const contrasena = process.env.HU1_COMITE_PASSWORD
  if (!correo && !contrasena) return
  if (!correoValido(correo) || !contrasenaValida(contrasena)) {
    throw new Error('Configure un correo institucional y una contraseña válida para el comité inicial de HU-1.')
  }
  const existente = await usuarios.buscarPorCorreo(correo)
  if (existente?.rol === 'comite') return
  if (existente) throw new Error('El correo reservado para el comité inicial ya pertenece a otra cuenta.')

  await usuarios.create({
    nombres: 'Comité',
    apellidos: 'Organizador',
    correo,
    institucion: 'Universidad de Lima',
    rol: 'comite',
    contrasenaHash: await hashContrasena(contrasena),
  })
}
