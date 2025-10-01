const { DataTypes } = require('sequelize');

module.exports = (sequelize) => {
  return sequelize.define('Person', {
    dni: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,            // constraint DB: unicidad del DNI
      validate: {
        isNumeric: true,
        len: [6, 12]           // ajustar según formato local
      }
    },
    nombres: { type: DataTypes.STRING, allowNull: false },
    apellidos: { type: DataTypes.STRING, allowNull: false },
    fechaNacimiento: { type: DataTypes.DATEONLY, allowNull: false },
    genero: { type: DataTypes.ENUM('M','F','O'), allowNull: false },
    ciudad: { type: DataTypes.STRING, allowNull: false }
  });
};
