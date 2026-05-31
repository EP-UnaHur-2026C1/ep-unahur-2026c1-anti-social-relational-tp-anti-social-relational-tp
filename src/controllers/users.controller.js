const { User, Post, PostImage, Tag } = require('../models')

const getUserById = async (req, res) => {
  const id = req.params.id
  const user = await User.findByPk(id, {
    include: [{ model: Post, as: 'posts', include: ['images', 'tags'] }],
  })
  if (!user) return res.status(404).json({ error: 'User not found' })
  res.status(200).json(user)
}

const getUsers = async (req, res) => {
  const users = await User.findAll()
  res.status(200).json(users)
}

const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body)
  } catch (err) {
    if (err.name === 'SequelizeUniqueConstraintError') {
      return res.status(409).json({ error: 'nickName or email already in use' })
    }
    res.status(500).json({ error: err.message })
  }
}