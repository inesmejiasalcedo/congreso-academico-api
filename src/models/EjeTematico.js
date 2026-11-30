// Tabla "ejes_tematicos": cada eje pertenece a una edición.
import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const EjeTematico = sequelize.define('EjeTematico', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING, allowNull: false },
  descripcion: { type: DataTypes.STRING, allowNull: false, defaultValue: '' },
  responsable: { type: DataTypes.STRING, allowNull: false, defaultValue: '' },
  trabajos: { type: DataTypes.INTEGER, allowNull: false, defaultValue: 0 },
  // edicionId lo agrega la relación (ver models/index.js)
}, {
  tableName: 'ejes_tematicos',
})

export default EjeTematico
