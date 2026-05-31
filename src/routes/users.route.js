const express = require('express');
const { User } = require('../db/models'); 
const schemaValidator = require('../middlewares/schemaValidator');
const userSchema = require('../schemas/user.schema');
const mw = require('../middlewares/existe.middleware');
const router = express.Router();

/**
 * @swagger
 * /users:
 * get:
 * summary: Obtener todos los usuarios
 * description: Retorna una lista de todos los usuarios registrados.
 * responses:
 * 200:
 * description: Lista de usuarios obtenida exitosamente.
 */
router.get('/', async (req, res) => {
  const users = await User.findAll();
  res.json(users);
});

/**
 * @swagger
 * /users:
 * post:
 * summary: Crear un nuevo usuario
 * description: Crea un nuevo usuario con el nickName proporcionado.
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * nickName:
 * type: string
 * description: NickName del usuario.
 * responses:
 * 201:
 * description: Usuario creado exitosamente.
 * 409:
 * description: Conflicto - nickName duplicado.
 * 500:
 * description: Error interno del servidor.
 */
router.post('/', schemaValidator(userSchema.createSchema), async (req, res) => {
  try {
    const creado = await User.create(req.body);
    res.status(201).json(creado);
  } catch (error) {
    if (error.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ message: 'nickName duplicado', errores: [] });
    }
    console.error(error);
    res.status(500).json({ message: 'Error interno del servidor' });
  }
});

/**
 * @swagger
 * /users/{id}:
 * get:
 * summary: Obtener un usuario por ID
 * description: Retorna la información de un usuario específico por su ID.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del usuario.
 * schema:
 * type: integer
 * responses:
 * 200:
 * description: Información del usuario obtenida exitosamente.
 * 404:
 * description: Usuario no encontrado.
 * 500:
 * description: Error interno del servidor.
 */
// 2. CORREGIDO: Sumamos validación de ID y Existencia en el GET
router.get('/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(User), 
  async (req, res) => {
    const user = await User.findByPk(req.params.id);
    // Vuela el "if (!user)" de acá
    res.json(user);
  }
);

/**
 * @swagger
 * /users/{id}:
 * put:
 * summary: Actualizar un usuario por ID
 * description: Actualiza la información de un usuario específico por su ID.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del usuario.
 * schema:
 * type: integer
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * nickName:
 * type: string
 * description: Nuevo nickName del usuario.
 * responses:
 * 200:
 * description: Usuario actualizado exitosamente.
 * 404:
 * description: Usuario no encontrado.
 * 409:
 * description: Conflicto - nickName duplicado.
 * 500:
 * description: Error interno del servidor.
 */
// 3. CORREGIDO: Orden de postas en el PUT (ID -> Existencia -> Joi Body -> Controller)
router.put('/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(User), 
  schemaValidator(userSchema.updateSchema), 
  async (req, res) => {
    try {
      const user = await User.findByPk(req.params.id);
      // Vuela el "if (!user)" de acá
      await user.update(req.body);
      res.json(user);
    } catch (error) {
      if (error.name === 'SequelizeUniqueConstraintError') {
        return res.status(409).json({ message: 'nickName duplicado', errores: [] });
      }
      console.error(error);
      res.status(500).json({ message: 'Error interno del servidor' });
    }
  }
);

/**
 * @swagger
 * /users/{id}:
 * delete:
 * summary: Eliminar un usuario por ID
 * description: Elimina un usuario específico por su ID.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del usuario.
 * schema:
 * type: integer
 * responses:
 * 204:
 * description: Usuario eliminado exitosamente.
 * 404:
 * description: Usuario no encontrado.
 * 500:
 * description: Error interno del servidor.
 */
// 4. CORREGIDO: Sumamos validación de ID y Existencia en el DELETE
router.delete('/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(User), 
  async (req, res) => {
    const user = await User.findByPk(req.params.id);
    // Vuela el "if (!user)" de acá
    await user.destroy();
    res.status(204).send();
  }
);

module.exports = router;