import prisma from '../config/prisma.js'
import usuarios, { perfilPublico } from '../repositories/UsuarioRepository.js'
import {
  contrasenaValida, correoValido, crearToken, hashContrasena, hashToken,
  limpiar, normalizarCorreo, tokenValido, verificarContrasena,
} from '../utils/credenciales.js'
import { correoConfigurado, enviarEnlaceCuenta } from '../utils/correoCuenta.js'

const hora = 60 * 60 * 1000
const reglaContrasena = 'Use de 8 a 128 caracteres, una mayúscula y un número.'
const rolesParticipante = ['autor', 'revisor', 'ambos']
const mensajeRecuperacion = 'Si hay una cuenta con ese correo, recibirá un enlace de recuperación.'
const mensajeEnlace = 'El enlace no es válido, ya se utilizó o venció.'
const enlaceConsumido = Symbol('enlace-consumido')

function sesionNueva(remember = false) {
  const token = crearToken()
  return {
    token,
    datos: { tokenHash: hashToken(token), expiraAt: new Date(Date.now() + hora * (remember ? 24 * 7 : 8)) },
  }
}

function datosPerfil(body) {
  return {
    nombres: limpiar(body.firstName),
    apellidos: limpiar(body.lastName),
    institucion: limpiar(body.institution),
  }
}

function erroresPerfil(datos) {
  const campos = {}
  if (!datos.nombres || datos.nombres.length > 120) campos.firstName = 'Ingrese sus nombres (máximo 120 caracteres).'
  if (!datos.apellidos || datos.apellidos.length > 120) campos.lastName = 'Ingrese sus apellidos (máximo 120 caracteres).'
  if (!datos.institucion || datos.institucion.length > 160) campos.institution = 'Ingrese su institución (máximo 160 caracteres).'
  return campos
}

function respuestaCampos(res, campos) {
  return res.status(400).json({ mensaje: 'Revise los campos marcados.', campos })
}

async function datosRegistro(body, rol, res) {
  const perfil = datosPerfil(body)
  const campos = erroresPerfil(perfil)
  const correo = normalizarCorreo(body.email)
  const autor = rol === 'autor' || rol === 'ambos'
  const carrera = autor ? limpiar(body.career) : ''
  const codigo = autor ? limpiar(body.studentCode) : ''
  if (!correoValido(correo)) campos.email = 'Ingrese un correo institucional válido.'
  if (!contrasenaValida(body.password)) campos.password = reglaContrasena
  if (body.password !== body.confirmPassword) campos.confirmPassword = 'Las contraseñas no coinciden.'
  if (autor && (!carrera || carrera.length > 120)) campos.career = 'Seleccione su carrera.'
  if (codigo.length > 40) campos.studentCode = 'El código admite hasta 40 caracteres.'
  if (rol !== 'comite' && body.acceptedTerms !== true) campos.acceptedTerms = 'Debe aceptar las bases y el tratamiento de datos.'
  if (Object.keys(campos).length) {
    respuestaCampos(res, campos)
    return null
  }

  return {
    ...perfil, correo, rol, carrera: carrera || null, codigoAlumno: codigo || null,
    contrasenaHash: await hashContrasena(body.password),
    terminosAceptadosAt: body.acceptedTerms === true ? new Date() : null,
  }
}

function correoOcupado(res) {
  return res.status(409).json({ mensaje: 'Ya existe una cuenta con ese correo.', campos: { email: 'Este correo ya está registrado.' } })
}

export async function registrar(req, res) {
  const body = req.body ?? {}
  if (!rolesParticipante.includes(body.role)) return respuestaCampos(res, { role: 'Seleccione un rol de participante.' })
  const datos = await datosRegistro(body, body.role, res)
  if (!datos) return
  const sesion = sesionNueva()
  try {
    const usuario = await usuarios.create({ ...datos, sesiones: { create: sesion.datos } })
    return res.status(201).json({ token: sesion.token, usuario: perfilPublico(usuario) })
  } catch (error) {
    if (error.code === 'P2002') return correoOcupado(res)
    throw error
  }
}

export async function iniciarSesion(req, res) {
  const { email, password, remember } = req.body ?? {}
  const correo = normalizarCorreo(email)
  const usuario = correoValido(correo) ? await usuarios.buscarPorCorreo(correo) : null
  const correcta = await verificarContrasena(password, usuario?.contrasenaHash)
  if (!usuario || !correcta) {
    return res.status(401).json({ mensaje: 'El correo o la contraseña no son correctos.' })
  }
  const perfil = await usuarios.obtenerPerfil(usuario.id)
  const sesion = sesionNueva(remember === true)
  const creada = await prisma.$transaction(async (tx) => {
    const vigente = await tx.usuario.updateMany({
      where: { id: usuario.id, contrasenaHash: usuario.contrasenaHash },
      data: { contrasenaHash: usuario.contrasenaHash },
    })
    if (!vigente.count) return false
    await tx.sesionUsuario.deleteMany({ where: { usuarioId: usuario.id, expiraAt: { lte: new Date() } } })
    await tx.sesionUsuario.create({ data: { ...sesion.datos, usuarioId: usuario.id } })
    return true
  })
  if (!creada) return res.status(401).json({ mensaje: 'Vuelva a iniciar sesión con su contraseña actual.' })
  return res.json({ token: sesion.token, usuario: perfilPublico(perfil) })
}

export async function cerrarSesion(req, res) {
  await prisma.sesionUsuario.deleteMany({ where: { id: req.auth.sesionId } })
  return res.status(204).end()
}

export async function miCuenta(req, res) {
  const usuario = await usuarios.obtenerPerfil(req.auth.id)
  if (!usuario) return res.status(401).json({ mensaje: 'La cuenta ya no está disponible.' })
  return res.json(perfilPublico(usuario))
}

export async function actualizarCuenta(req, res) {
  const body = req.body ?? {}
  const datos = datosPerfil(body)
  const campos = erroresPerfil(datos)
  const revisor = ['revisor', 'ambos'].includes(req.auth.rol)
  if (revisor) {
    const intereses = body.interests
    if (!Array.isArray(intereses) || intereses.length > 100
      || intereses.some((id) => !Number.isInteger(id) || id < 1 || id > 2147483647)) {
      campos.interests = 'Seleccione líneas de interés válidas.'
    } else {
      const ids = [...new Set(intereses)]
      if (ids.length) {
        const edicion = await prisma.edicion.findFirst({ orderBy: { id: 'desc' }, select: { id: true } })
        const cantidad = edicion ? await prisma.ejeTematico.count({
          where: { id: { in: ids }, edicionId: edicion.id },
        }) : 0
        if (cantidad !== ids.length) campos.interests = 'Seleccione ejes de la edición vigente.'
      }
      datos.intereses = { set: ids.map((id) => ({ id })) }
    }
  }
  if (Object.keys(campos).length) return respuestaCampos(res, campos)
  try {
    await usuarios.update(req.auth.id, datos)
  } catch (error) {
    if (error.code === 'P2025') return res.status(409).json({ mensaje: 'Los ejes disponibles cambiaron. Recargue la página.' })
    throw error
  }
  return miCuenta(req, res)
}

async function reemplazarContrasena(usuario, nueva, { sesionConservada, enlaceId } = {}) {
  const contrasenaHash = await hashContrasena(nueva)
  return prisma.$transaction(async (tx) => {
    const resultado = await tx.usuario.updateMany({
      where: { id: usuario.id, contrasenaHash: usuario.contrasenaHash },
      data: { contrasenaHash },
    })
    if (!resultado.count) return false
    if (enlaceId) {
      const consumido = await tx.enlaceCuenta.deleteMany({
        where: { id: enlaceId, usuarioId: usuario.id, tipo: 'recuperacion', expiraAt: { gt: new Date() } },
      })
      if (!consumido.count) throw enlaceConsumido
    }
    await tx.enlaceCuenta.deleteMany({ where: { usuarioId: usuario.id, tipo: 'recuperacion' } })
    await tx.sesionUsuario.deleteMany({
      where: { usuarioId: usuario.id, ...(sesionConservada ? { id: { not: sesionConservada } } : {}) },
    })
    return true
  }).catch((error) => {
    if (error === enlaceConsumido) return false
    throw error
  })
}

export async function cambiarContrasena(req, res) {
  const { current, next, confirm } = req.body ?? {}
  if (!contrasenaValida(next)) return respuestaCampos(res, { next: reglaContrasena })
  if (next !== confirm) return respuestaCampos(res, { confirm: 'Las contraseñas no coinciden.' })
  const usuario = await usuarios.findOne(req.auth.id)
  if (!usuario || !await verificarContrasena(current, usuario.contrasenaHash)) {
    return respuestaCampos(res, { current: 'La contraseña actual no es correcta.' })
  }
  if (!await reemplazarContrasena(usuario, next, { sesionConservada: req.auth.sesionId })) {
    return res.status(409).json({ mensaje: 'La contraseña cambió. Vuelva a intentarlo.' })
  }
  return res.status(204).end()
}

async function enviarNuevoEnlace(correo, tipo, usuarioId) {
  const token = crearToken()
  const registro = await prisma.enlaceCuenta.create({
    data: {
      correo, tipo, usuarioId, tokenHash: hashToken(token),
      expiraAt: new Date(Date.now() + hora * (tipo === 'invitacion' ? 48 : 0.5)),
    },
  })
  try {
    await enviarEnlaceCuenta({ correo, tipo, token })
    return true
  } catch (error) {
    console.error('No se pudo enviar el correo de HU-1:', error.code ?? error.name)
    await prisma.enlaceCuenta.deleteMany({ where: { id: registro.id } })
    return false
  }
}

export async function solicitarRecuperacion(req, res) {
  const correo = normalizarCorreo(req.body?.email)
  if (!correoValido(correo)) return respuestaCampos(res, { email: 'Ingrese un correo institucional válido.' })
  if (!correoConfigurado()) return res.status(503).json({ mensaje: 'El servicio de correo no está disponible temporalmente.' })
  const usuario = await usuarios.buscarPorCorreo(correo)
  if (usuario) await enviarNuevoEnlace(correo, 'recuperacion', usuario.id)
  return res.status(202).json({ mensaje: mensajeRecuperacion })
}

export async function recuperarContrasena(req, res) {
  const { token, password, confirmPassword } = req.body ?? {}
  if (!tokenValido(token)) return res.status(400).json({ mensaje: mensajeEnlace })
  if (!contrasenaValida(password)) return respuestaCampos(res, { password: reglaContrasena })
  if (password !== confirmPassword) return respuestaCampos(res, { confirmPassword: 'Las contraseñas no coinciden.' })
  const enlace = await prisma.enlaceCuenta.findUnique({
    where: { tokenHash: hashToken(token) },
    include: { usuario: true },
  })
  if (!enlace?.usuario || enlace.tipo !== 'recuperacion' || enlace.expiraAt <= new Date()
    || !await reemplazarContrasena(enlace.usuario, password, { enlaceId: enlace.id })) {
    return res.status(400).json({ mensaje: mensajeEnlace })
  }
  return res.status(204).end()
}

export async function invitarComite(req, res) {
  const correo = normalizarCorreo(req.body?.email)
  if (!correoValido(correo)) return respuestaCampos(res, { email: 'Ingrese un correo institucional válido.' })
  if (await usuarios.buscarPorCorreo(correo)) return correoOcupado(res)
  if (!correoConfigurado() || !await enviarNuevoEnlace(correo, 'invitacion')) {
    return res.status(503).json({ mensaje: 'No se pudo enviar la invitación. Intente más tarde.' })
  }
  return res.status(201).json({ mensaje: 'Invitación enviada al correo institucional.' })
}

export async function activarComite(req, res) {
  const body = req.body ?? {}
  if (!tokenValido(body.invitation)) return respuestaCampos(res, { invitation: mensajeEnlace })
  const datos = await datosRegistro(body, 'comite', res)
  if (!datos) return
  const sesion = sesionNueva()
  try {
    const usuario = await prisma.$transaction(async (tx) => {
      const utilizado = await tx.enlaceCuenta.deleteMany({
        where: {
          tokenHash: hashToken(body.invitation), correo: datos.correo, tipo: 'invitacion',
          expiraAt: { gt: new Date() },
        },
      })
      if (!utilizado.count) return null
      return tx.usuario.create({ data: { ...datos, sesiones: { create: sesion.datos } } })
    })
    if (!usuario) return respuestaCampos(res, { invitation: 'La invitación venció o no corresponde a este correo.' })
    return res.status(201).json({ token: sesion.token, usuario: perfilPublico(usuario) })
  } catch (error) {
    if (error.code === 'P2002') return correoOcupado(res)
    throw error
  }
}

export async function listarRevisores(req, res) {
  if (req.query.rol !== 'revisor') return res.status(400).json({ mensaje: 'Use el filtro rol=revisor.' })
  const revisores = await usuarios.listarRevisores()
  return res.json(revisores.map((usuario) => ({
    id: usuario.id,
    nombre: `${usuario.nombres} ${usuario.apellidos}`,
    correo: usuario.correo,
    institucion: usuario.institucion,
    rol: usuario.rol,
    intereses: usuario.intereses.map(({ id }) => id),
  })))
}
