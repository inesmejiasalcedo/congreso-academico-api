import RepositoryBase from './RepositoryBase.js'
import prisma from '../config/prisma.js'

const seleccionPerfil = {
  id: true,
  nombres: true,
  apellidos: true,
  correo: true,
  institucion: true,
  carrera: true,
  codigoAlumno: true,
  rol: true,
  intereses: { select: { id: true } },
}

export function perfilPublico(usuario) {
  return {
    id: usuario.id,
    firstName: usuario.nombres,
    lastName: usuario.apellidos,
    name: `${usuario.nombres} ${usuario.apellidos}`,
    email: usuario.correo,
    institution: usuario.institucion,
    career: usuario.carrera ?? '',
    studentCode: usuario.codigoAlumno ?? '',
    role: usuario.rol,
    interests: (usuario.intereses ?? []).map(({ id }) => id),
  }
}

class UsuarioRepository extends RepositoryBase {
  constructor() {
    super(prisma.usuario)
  }

  buscarPorCorreo(correo) {
    return this.model.findUnique({ where: { correo } })
  }

  obtenerPerfil(id) {
    return this.model.findUnique({ where: { id }, select: seleccionPerfil })
  }

  listarRevisores() {
    return this.model.findMany({
      where: { rol: { in: ['revisor', 'ambos'] } },
      select: seleccionPerfil,
      orderBy: [{ apellidos: 'asc' }, { id: 'asc' }],
    })
  }
}

export default new UsuarioRepository()
