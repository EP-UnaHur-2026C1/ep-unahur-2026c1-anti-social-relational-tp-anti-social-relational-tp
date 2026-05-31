const { Router } = require("express");
const {
  getTags,
  getTagById,
  createTag,
  updateTag,
  deleteTag,
} = require("../controllers/tags.controller");
const { Tag } = require("../models");
const mw = require("../middlewares/existe.middleware");
const route = Router();


/**
 * @swagger
 * /tags:
 * get:
 * summary: Obtener todos los tags
 * description: Retorna una lista completa de todas las etiquetas registradas en el sistema.
 * responses:
 * 200:
 * description: Lista de tags obtenida exitosamente.
 * 500:
 * description: Error interno del servidor.
 */
route.get("/tags", getTags);

/**
 * @swagger
 * /tags/{id}:
 * get:
 * summary: Obtener un tag por ID
 * description: Retorna la información de una etiqueta específica buscando por su ID numérico.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID numérico de la etiqueta.
 * schema:
 * type: integer
 * responses:
 * 200:
 * description: Etiqueta encontrada exitosamente.
 * 400:
 * description: El ID provisto no tiene un formato numérico válido.
 * 404:
 * description: La etiqueta no existe en la base de datos.
 */
route.get(
  "/tags/:id",
  mw.validaPathParameterMiddleware,
  mw.validaExisteMiddleware(Tag),
  getTagById,
);

/**
 * @swagger
 * /tags:
 * post:
 * summary: Crear un nuevo tag
 * description: Crea una nueva etiqueta con los datos provistos en el cuerpo de la petición.
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * required:
 * - name
 * properties:
 * name:
 * type: string
 * description: Nombre único de la etiqueta.
 * responses:
 * 201:
 * description: Etiqueta creada exitosamente.
 * 400:
 * description: Error de validación en los campos enviados o faltantes.
 * 500:
 * description: Error interno del servidor.
 */
route.post("/tags", createTag);

/**
 * @swagger
 * /tags/{id}:
 * put:
 * summary: Actualizar un tag por ID
 * description: Modifica los datos de una etiqueta