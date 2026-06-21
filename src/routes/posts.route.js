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

// CRUD POSTS
route.get('/posts', getPosts)

route.get('/posts/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  getPostById
)

route.post('/posts', 
  schemaValidator(schemaPostCreate), 
  createPost
)

route.put('/posts/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  schemaValidator(schemaPostUpdate), 
  updatePost
)

route.delete('/posts/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  deletePost
)

// IMÁGENES DE UN POST
route.post('/posts/:id/images', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  addImageUrl
)

route.post('/posts/:id/images/upload', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  upload.single('image'), 
  uploadImage
)

route.delete('/posts/:id/images/:imageId', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post), 
  deleteImage
)


// TAGS EN UN POST
route.post('/posts/:id/tags/:tagId', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post),
  mw.validaExisteMiddleware(Tag, 'tagId'), 
  addTag
)

route.delete('/posts/:id/tags/:tagId', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post),
  mw.validaExisteMiddleware(Tag, 'tagId'), 
  removeTag
)

// COMENTARIOS ANIDADOS

route.get('/posts/:postId/comments', 
  mw.validaExisteMiddleware(Post, 'postId'), 
  getCommentsByPost
)

route.post('/posts/:postId/comments', 
  mw.validaExisteMiddleware(Post, 'postId'), 
  createComment
)

route.put('/posts/:postId/comments/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post, 'postId'), 
  mw.validaExisteMiddleware(Comment, 'id'), 
  updateComment
)

route.delete('/posts/:postId/comments/:id', 
  mw.validaPathParameterMiddleware, 
  mw.validaExisteMiddleware(Post, 'postId'), 
  mw.validaExisteMiddleware(Comment, 'id'), 
  deleteComment
)

module.exports = route