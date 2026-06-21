const { User, Post } = require("../db/models");

const getUserById = async (req, res) => {
  const user = await User.findByPk(req.params.id, {
    include: [{ model: Post, as: "posts", include: ["images", "tags"] }],
  });
  res.status(200).json(user);
};

const getUsers = async (req, res) => {
  const users = await User.findAll();
  res.status(200).json(users);
};

// Crea un nuevo usuario
const createUser = async (req, res) => {
  try {
    const user = await User.create(req.body);
    return res.status(201).json(user);
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "El nickname ya está en uso." });
    }
    return res.status(500).json({ error: err.message });
  }
};

const updateUser = async (req, res) => {
  try {
    const user = await User.findByPk(req.params.id);
    await user.update(req.body);
    res.status(200).json(user);
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "El nickname ya está en uso." });
    }
    res.status(500).json({ error: err.message });
  }
};

module.exports = { getUserById, getUsers, createUser, updateUser };
