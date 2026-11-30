// Repositorio de ediciones: usa los métodos de RepositoryBase
// y agrega uno propio para traer la edición vigente con todo lo configurado.
import RepositoryBase from './RepositoryBase.js'
import { Edicion, EjeTematico, TipoTrabajo, Criterio } from '../models/index.js'

class EdicionRepository extends RepositoryBase {
  constructor() {
    super(Edicion)
  }

  // La edición vigente es la más reciente (la de id más alto).
  // "include" trae también sus ejes, tipos y criterios gracias a las relaciones.
  async findActual() {
    return await Edicion.findOne({
      include: [
        { model: EjeTematico, as: 'ejes' },
        { model: TipoTrabajo, as: 'tipos' },
        { model: Criterio, as: 'criterios' },
      ],
      order: [
        ['id', 'DESC'],
        [{ model: EjeTematico, as: 'ejes' }, 'id', 'ASC'],
        [{ model: TipoTrabajo, as: 'tipos' }, 'id', 'ASC'],
        [{ model: Criterio, as: 'criterios' }, 'id', 'ASC'],
      ],
    })
  }
}

export default new EdicionRepository()
