// Aquí se juntan todos los modelos y se definen las relaciones entre ellos.
//
// Relación: una Edición tiene muchos Ejes, muchos Tipos de trabajo y muchos Criterios.
// Cada uno de ellos pertenece a una sola Edición (columna edicionId).
import Edicion from './Edicion.js'
import EjeTematico from './EjeTematico.js'
import TipoTrabajo from './TipoTrabajo.js'
import Criterio from './Criterio.js'
import Formato from './Formato.js'

Edicion.hasMany(EjeTematico, { as: 'ejes', foreignKey: 'edicionId', onDelete: 'CASCADE' })
EjeTematico.belongsTo(Edicion, { foreignKey: 'edicionId' })

Edicion.hasMany(TipoTrabajo, { as: 'tipos', foreignKey: 'edicionId', onDelete: 'CASCADE' })
TipoTrabajo.belongsTo(Edicion, { foreignKey: 'edicionId' })

Edicion.hasMany(Criterio, { as: 'criterios', foreignKey: 'edicionId', onDelete: 'CASCADE' })
Criterio.belongsTo(Edicion, { foreignKey: 'edicionId' })

export { Edicion, EjeTematico, TipoTrabajo, Criterio, Formato }
