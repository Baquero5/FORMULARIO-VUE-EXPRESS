const express = require('express');
const cors = require('cors');
const { sequelize, Person } = require('./models');
const { check, validationResult } = require('express-validator');

const app = express();
app.use(cors());
app.use(express.json());

// 1) Check DNI endpoint (para validación dinámica en frontend)
app.get('/api/persons/check-dni', async (req, res) => {
  const dni = req.query.dni;
  if(!dni) return res.json({ exists: false });
  const person = await Person.findOne({ where: { dni } });
  res.json({ exists: !!person });
});

// 2) Crear persona
app.post('/api/persons', [
  check('dni').notEmpty().isNumeric().isLength({ min: 6, max: 12 }),
  check('nombres').notEmpty(),
  check('apellidos').notEmpty(),
  check('fechaNacimiento').isISO8601(),
  check('genero').isIn(['M','F','O']),
  check('ciudad').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });

  const { dni, nombres, apellidos, fechaNacimiento, genero, ciudad } = req.body;

  try {
    // pre-check de unicidad (respuesta amable)
    const existing = await Person.findOne({ where: { dni } });
    if(existing) return res.status(400).json({ errors: [{ msg: 'DNI ya registrado', param:'dni' }] });

    const person = await Person.create({ dni, nombres, apellidos, fechaNacimiento, genero, ciudad });
    res.status(201).json(person);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ errors: [{ msg: 'DNI ya registrado', param:'dni' }] });
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// 3) Listar
app.get('/api/persons', async (req, res) => {
  const list = await Person.findAll({ order: [['id','DESC']] });
  res.json(list);
});

// 4) Actualizar
app.put('/api/persons/:id', [
  check('dni').notEmpty().isNumeric().isLength({ min: 6, max: 12 }),
  check('nombres').notEmpty(),
  check('apellidos').notEmpty(),
  check('fechaNacimiento').isISO8601(),
  check('genero').isIn(['M','F','O']),
  check('ciudad').notEmpty()
], async (req, res) => {
  const errors = validationResult(req);
  if(!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { id } = req.params;
  const { dni, nombres, apellidos, fechaNacimiento, genero, ciudad } = req.body;
  try {
    const person = await Person.findByPk(id);
    if(!person) return res.status(404).json({ error: 'No encontrado' });

    // si cambia el DNI, verificar que no exista otro con ese DNI
    if (dni !== person.dni) {
      const exists = await Person.findOne({ where: { dni } });
      if (exists) return res.status(400).json({ errors: [{ msg: 'DNI ya registrado', param:'dni' }] });
    }

    await person.update({ dni, nombres, apellidos, fechaNacimiento, genero, ciudad });
    res.json(person);
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError')
      return res.status(400).json({ errors: [{ msg: 'DNI ya registrado', param:'dni' }] });
    console.error(err);
    res.status(500).json({ error: 'Error del servidor' });
  }
});

// 5) Eliminar
app.delete('/api/persons/:id', async (req, res) => {
  const { id } = req.params;
  const person = await Person.findByPk(id);
  if(!person) return res.status(404).json({ error: 'No encontrado' });
  await person.destroy();
  res.json({ ok: true });
});

// arrancar servidor y sync BD
(async () => {
  await sequelize.sync(); // crea tables si no existen
  app.listen(3000, () => console.log('API escuchando en http://localhost:3000'));
})();
