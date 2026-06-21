const { Comment, User, Post } = require('../models')

const VISIBILITY_MONTHS = parseInt(process.env.COMMENT_VISIBILITY_MONTHS || '6', 10)

const getCommentsByPost = async (req, res) => {
  const post = await Post.findByPk(req.params.postId)
  if (!post) return res.status(404).json({ error: 'Post not found' })

  const cutoff = new Date()
  cutoff.setMonth(cutoff.getMonth() - VISIBILITY_MONTHS)

  const comments = await Comment.findAll({
    where: { postId: req.params.postId },
    include: [{ model: User, as: 'user', attributes: ['id', 'nickName'] }],
    order: [['commentDate', 'ASC']],
  })

  const result = comments.map(c => {
    const obj = c.toJSON()
    obj.isVisible = new Date(obj.commentDate) >= cutoff
    return obj
  })

  res.status(200).json(result)
}

const createComment = async (req, res) => {
  const post = await Post.findByPk(req.params.postId)
  if (!post) return res.status(404).json({ error: 'Post no encontrado' })
  const user = await User.findByPk(req.body.userId)
  if (!user) return res.status(404).json({ error: 'User no encontrado' })
  const comment = await Comment.create({
    content: req.body.content,
    userId: req.body.userId,
    postId: parseInt(req.params.postId),
    isVisible: true,
  })
  res.status(201).json(comment)
}

const updateComment = async (req, res) => {
  const comment = await Comment.findOne({ where: { id: req.params.id, postId: req.params.postId } })
  if (!comment) return res.status(404).json({ error: 'Comentario no encontrado' })
  await comment.update(req.body)
  res.status(200).json(comment)
}

const deleteComment = async (req, res) => {
  const comment = await Comment.findOne({ where: { id: req.params.id, postId: req.params.postId } })
  if (!comment) return res.status(404).json({ error: 'Comentario no encontrado' })
  await comment.destroy()
  res.status(204).send()
}

module.exports = { getCommentsByPost, createComment, updateComment, deleteComment }
