// Repositorio de criterios: todo lo hereda de RepositoryBase.
import RepositoryBase from './RepositoryBase.js'
import prisma from '../config/prisma.js'

export default new RepositoryBase(prisma.criterio)
