// Repositorio base: las operaciones que se repiten para cualquier tabla.
// Recibe el "modelo" de Prisma (por ejemplo prisma.ejeTematico) y reutiliza estos métodos.

// Convierte el id que llega (a veces como texto, ej. "3") a número.
// Si no es un número válido devuelve null.
function aNumero(id) {
  const numero = Number(id)
  return Number.isInteger(numero) ? numero : null
}

export default class RepositoryBase {
  constructor(model) {
    this.model = model
  }

  async findAll(where = {}) {
    return await this.model.findMany({ where, orderBy: { id: 'asc' } })
  }

  async findOne(id) {
    const numero = aNumero(id)
    if (numero === null) return null
    return await this.model.findUnique({ where: { id: numero } })
  }

  async create(datos) {
    return await this.model.create({ data: datos })
  }

  // Devuelve null si el registro no existe
  async update(id, datos) {
    const existe = await this.findOne(id)
    if (!existe) return null
    return await this.model.update({ where: { id: existe.id }, data: datos })
  }

  // Devuelve true si se borró, false si no existía
  async remove(id) {
    const numero = aNumero(id)
    if (numero === null) return false
    const resultado = await this.model.deleteMany({ where: { id: numero } })
    return resultado.count > 0
  }
}
