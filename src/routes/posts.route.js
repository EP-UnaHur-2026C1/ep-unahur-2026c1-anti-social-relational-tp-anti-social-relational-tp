const { Router } = require('express')
const Joi = require('joi') 
const { getPosts, getPostById, createPost, updatePost, deletePost, addImageUrl, uploadImage, deleteImage, addTag, removeTag } = require('../controllers/posts.controller')
const { getCommentsByPost, createComment, updateComment, deleteComment } = require('../controllers/comments.controller')
const { Post, Comment, Tag } = require('../models')
const mw = require('../middlewares/existe.middleware')
const upload = require('../middlewares/upload')
const schemaValidator = require('../middlewares/schemaValidator')

const schemaPostCreate = Joi.object({
  title: Joi.string().min(3).max(100).required().label('título'),
  content: Joi.string().min(5).required().label('contenido'),
  userId: Joi.number().integer().required().label('ID de usuario')
})

const schemaPostUpdate = schemaPostCreate.fork(['title', 'content', 'userId'], (s) => s.optional())

const route = Router()

// ==========================================
// CRUD POSTS
// ==========================================

/**
 * @swagger
 * /posts:
 * get:
 * summary: Obtener todos los posts
 * description: Retorna una lista de todas las publicaciones.
 * responses:
 * 200:
 * description: Lista de posts obtenida exitosamente.
 * 500:
 * description: Error interno del servidor.
 */
route.get('/posts', getPosts)

/**
 * @swagger
 * /posts/{id}:
 * get:
 * summary: Obtener un post por ID
 * description: Retorna los detalles de un post específico buscando por su ID.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID numérico del post.
 * schema:
 * type: integer
 * responses:
 * 200:
 * description: Post encontrado exitosamente.
 * 400:
 * description: El ID provisto no tiene un formato válido.
 * 404:
 * description: Post no encontrado.
 */
route.get('/posts/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  getPostById
)

/**
 * @swagger
 * /posts:
 * post:
 * summary: Crear un nuevo post
 * description: Crea un post validando el body con Joi.
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * required:
 * - title
 * - content
 * - userId
 * properties:
 * title:
 * type: string
 * description: Título del post (mínimo 3 caracteres).
 * content:
 * type: string
 * description: Cuerpo del post (mínimo 5 caracteres).
 * userId:
 * type: integer
 * description: ID del usuario autor del post.
 * responses:
 * 201:
 * description: Post creado exitosamente.
 * 400:
 * description: Error de validación en los campos enviados.
 */
route.post('/posts', 
  schemaValidator(schemaPostCreate), 
  createPost
)

/**
 * @swagger
 * /posts/{id}:
 * put:
 * summary: Actualizar un post por ID
 * description: Modifica de forma parcial o total un post existente.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID numérico del post a modificar.
 * schema:
 * type: integer
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * title:
 * type: string
 * content:
 * type: string
 * userId:
 * type: integer
 * responses:
 * 200:
 * description: Post actualizado exitosamente.
 * 400:
 * description: ID inválido o error de validación en el body.
 * 404:
 * description: El post no existe.
 */
route.put('/posts/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  schemaValidator(schemaPostUpdate), 
  updatePost
)

/**
 * @swagger
 * /posts/{id}:
 * delete:
 * summary: Eliminar un post por ID
 * description: Borra un post de la base de datos.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID numérico del post a eliminar.
 * schema:
 * type: integer
 * responses:
 * 204:
 * description: Post eliminado exitosamente (sin contenido).
 * 400:
 * description: ID provisto inválido.
 * 404:
 * description: El post no existe.
 */
route.delete('/posts/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  deletePost
)

// ==========================================
// IMÁGENES DE UN POST
// ==========================================

/**
 * @swagger
 * /posts/{id}/images:
 * post:
 * summary: Agregar imagen a un post por URL
 * description: Vincula una URL de imagen a un posteo existente.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del post.
 * schema:
 * type: integer
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * required:
 * - url
 * properties:
 * url:
 * type: string
 * description: URL de la imagen.
 * responses:
 * 201:
 * description: Imagen agregada exitosamente.
 * 404:
 * description: El post no existe.
 */
route.post('/posts/:id/images', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  addImageUrl
)

/**
 * @swagger
 * /posts/{id}/images/upload:
 * post:
 * summary: Subir imagen física a un post (Multer)
 * description: Procesa y sube una imagen al servidor vinculándola al post.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del post.
 * schema:
 * type: integer
 * requestBody:
 * required: true
 * content:
 * multipart/form-data:
 * schema:
 * type: object
 * properties:
 * image:
 * type: string
 * format: binary
 * description: Archivo de imagen (jpg, png, etc. Máx 5MB).
 * responses:
 * 201:
 * description: Archivo subido y guardado exitosamente.
 * 400:
 * description: Tipo de archivo no permitido o supera el tamaño límite.
 * 404:
 * description: El post no existe.
 */
route.post('/posts/:id/images/upload', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  upload.single('image'), 
  uploadImage
)

/**
 * @swagger
 * /posts/{id}/images/{imageId}:
 * delete:
 * summary: Eliminar una imagen de un post
 * description: Desvincula y borra una imagen específica de un post.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del post.
 * schema:
 * type: integer
 * - in: path
 * name: imageId
 * required: true
 * description: ID de la imagen a eliminar.
 * schema:
 * type: integer
 * responses:
 * 204:
 * description: Imagen eliminada correctamente.
 * 404:
 * description: El post o la imagen no existen.
 */
route.delete('/posts/:id/images/:imageId', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  deleteImage
)

// ==========================================
// TAGS EN UN POST
// ==========================================

/**
 * @swagger
 * /posts/{id}/tags/{tagId}:
 * post:
 * summary: Asociar un tag a un post
 * description: Añade una etiqueta existente a un posteo.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del post.
 * schema:
 * type: integer
 * - in: path
 * name: tagId
 * required: true
 * description: ID del tag que se quiere vincular.
 * schema:
 * type: integer
 * responses:
 * 200:
 * description: Tag asociado con éxito.
 * 44:
 * description: El post o el tag no existen en la base de datos.
 */
route.post('/posts/:id/tags/:tagId', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post),
  mw.validaExisteMiddleware(Tag, 'tagId'), 
  addTag
)

/**
 * @swagger
 * /posts/{id}/tags/{tagId}:
 * delete:
 * summary: Remover un tag de un post
 * description: Quita la relación entre un tag y un posteo.
 * parameters:
 * - in: path
 * name: id
 * required: true
 * description: ID del post.
 * schema:
 * type: integer
 * - in: path
 * name: tagId
 * required: true
 * description: ID del tag a remover.
 * schema:
 * type: integer
 * responses:
 * 200:
 * description: Tag desvinculado con éxito.
 * 404:
 * description: El post o el tag no existen.
 */
route.delete('/posts/:id/tags/:tagId', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post),
  mw.validaExisteMiddleware(Tag, 'tagId'), 
  removeTag
)

// ==========================================
// COMENTARIOS ANIDADOS
// ==========================================

/**
 * @swagger
 * /posts/{postId}/comments:
 * get:
 * summary: Obtener comentarios de un post
 * description: Lista todos los comentarios de un posteo con datos del autor y visibilidad calculada.
 * parameters:
 * - in: path
 * name: postId
 * required: true
 * description: ID del post del cual queremos ver los comentarios.
 * schema:
 * type: integer
 * responses:
 * 200:
 * description: Lista de comentarios del posteo.
 * 404:
 * description: El post especificado no existe.
 */
route.get('/posts/:postId/comments', 
  mw.validaExisteMiddleware(Post, 'postId'), 
  getCommentsByPost
)

/**
 * @swagger
 * /posts/{postId}/comments:
 * post:
 * summary: Crear un comentario en un post
 * description: Publica un comentario bajo un post específico.
 * parameters:
 * - in: path
 * name: postId
 * required: true
 * description: ID del post a comentar.
 * schema:
 * type: integer
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * required:
 * - content
 * - userId
 * properties:
 * content:
 * type: string
 * description: Contenido del comentario.
 * userId:
 * type: integer
 * description: ID del usuario que comenta.
 * responses:
 * 201:
 * description: Comentario creado con éxito.
 * 404:
 * description: El post o el usuario no existen.
 */
route.post('/posts/:postId/comments', 
  mw.validaExisteMiddleware(Post, 'postId'), 
  createComment
)

/**
 * @swagger
 * /posts/{postId}/comments/{id}:
 * put:
 * summary: Modificar un comentario de un post
 * description: Edita el contenido de un comentario específico.
 * parameters:
 * - in: path
 * name: postId
 * required: true
 * description: ID del post contenedor.
 * schema:
 * type: integer
 * - in: path
 * name: id
 * required: true
 * description: ID del comentario a editar.
 * schema:
 * type: integer
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * content:
 * type: string
 * responses:
 * 200:
 * description: Comentario actualizado con éxito.
 * 400:
 * description: ID de comentario inválido.
 * 404:
 * description: El post o el comentario no existen.
 */
route.put('/posts/:postId/comments/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post, 'postId'), 
  mw.validaExisteMiddleware(Comment, 'id'), 
  updateComment
)

/**
 * @swagger
 * /posts/{postId}/comments/{id}:
 * delete:
 * summary: Eliminar un comentario de un post
 * description: Borra definitivamente un comentario.
 * parameters:
 * - in: path
 * name: postId
 * required: true
 * description: ID del post contenedor.
 * schema:
 * type: integer
 * - in: path
 * name: id
 * required: true
 * description: ID del comentario a borrar.
 * schema:
 * type: integer
 * responses:
 * 204:
 * description: Comentario eliminado.
 * 400:
 * description: ID inválido.
 * 404:
 * description: El post o el comentario no existen.
 */
route.delete('/posts/:postId/comments/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post, 'postId'), 
  mw.validaExisteMiddleware(Comment, 'id'), 
  deleteComment
)

module.exports = route