const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerJsdoc = require('swagger-jsdoc');
const { sequelize, User } = require('./src/db/models');
require('dotenv').config();

const app = express();
const PORT = process.env.PORT;

app.use(express.json());

const swaggerSpec = swaggerJsdoc(require('./swagger.config'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec));

async function responderErrorSequelize(res, error) {
  if (error.name === 'SequelizeUniqueConstraintError') {
    return res.status(409).json({
      message: 'nickName duplicado o conflicto de unicidad.',
      errores:
        error.errors?.map((e) => ({
          atributo: e.path || e.validatorKey,
          error: e.message
        })) || []
    });
  }
  console.error(error);
  return res.status(500).json({ message: 'Error interno del servidor.' });
}

/**
 * @swagger
 * /:
 *   get:
 *     summary: Mensaje de bienvenida
 *     description: Retorna un mensaje de bienvenida para la API.
 *     responses:
 *       200:
 *         description: Mensaje de bienvenida.
 */
app.get('/', (req, res) => {
  res.send('UnaHur - Anti-Social net');
});

/**
 * @swagger
 * /users:
 *   get:
 *     summary: Obtener todos los usuarios
 *     description: Retorna una lista de todos los usuarios registrados.
 *     responses:
 *       200:
 *         description: Lista de usuarios obtenida exitosamente.
 */
app.use('/users', require('./src/routes/users.route'));

app.listen(PORT, async (err) => {
  if (err) {
    console.error(err.message);
    process.exit(1);
  }
  try {
    await sequelize.sync({ force: true });
    console.log('OK tablas User recreadas desde cero.');

    await User.bulkCreate([
      { nickName: 'usr001' },
      { nickName: 'usr002' },
      { nickName: 'usr003' }
    ]);
    console.log('OK datos iniciales de usuarios cargados.');
  } catch (dbError) {
    console.error('Error DB:', dbError.message);
    process.exit(1);
  }
  console.log(`App iniciada en el puerto ${PORT}`);
});