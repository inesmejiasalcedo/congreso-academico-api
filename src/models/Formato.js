// Tabla "formatos": lista de formatos que se pueden elegir para un tipo de trabajo.
import { DataTypes } from 'sequelize'
import sequelize from '../config/database.js'

const Formato = sequelize.define('Formato', {
  id: { type: DataTypes.INTEGER, primaryKey: true, autoIncrement: true },
  nombre: { type: DataTypes.STRING, allowNull: false, unique: true },
}, {
  tableName: 'formatos',
})

export default Formato
