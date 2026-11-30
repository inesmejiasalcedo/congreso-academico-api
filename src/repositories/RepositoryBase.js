// Repositorio base: las operaciones que se repiten para cualquier tabla.
// Cada repositorio recibe un modelo de Sequelize y reutiliza estos métodos.
export default class RepositoryBase {
  constructor(model) {
    this.model = model
  }

  async findAll(where = {}) {
    return await this.model.findAll({ where, order: [['id', 'ASC']] })
  }

  async findOne(id) {
    return await this.model.findByPk(id)
  }

  async create(datos) {
    return await this.model.create(datos)
  }

  async update(id, datos) {
    const registro = await this.model.findByPk(id)
    if (!registro) return null
    return await registro.update(datos)
  }

  async remove(id) {
    const borrados = await this.model.destroy({ where: { id } })
    return borrados > 0
  }
}
