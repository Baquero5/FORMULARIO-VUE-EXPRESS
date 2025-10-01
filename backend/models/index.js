const { Sequelize } = require('sequelize');
const sequelize = new Sequelize({
  dialect: 'sqlite',
  storage: './database.sqlite' // archivo local
});

const PersonModel = require('./person')(sequelize);

module.exports = { sequelize, Person: PersonModel };
