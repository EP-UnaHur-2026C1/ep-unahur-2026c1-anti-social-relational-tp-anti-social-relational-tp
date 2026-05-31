const { Tag, Post } = require("../models");

const getTags = async (req, res) => {
  const tags = await Tag.findAll({ order: [["name", "ASC"]] });
  res.status(200).json(tags);
};

const getTagById = async (req, res) => {
  const tag = await Tag.findByPk(req.params.id, {
    include: [{ model: Post, as: "posts", through: { attributes: [] } }],
  });
  if (!tag) return res.status(404).json({ error: "Tag no encontrado" });
  res.status(200).json(tag);
};

const createTag = async (req, res) => {
  try {
    const tag = await Tag.create(req.body);
    res.status(201).json(tag);
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "Ese nombre del Tag ya existe" });
    }
    res.status(500).json({ error: err.message });
  }
};

const updateTag = async (req, res) => {
  try {
    const tag = await Tag.findByPk(req.params.id);
    if (!tag) return res.status(404).json({ error: "Tag no encontrado" });
    await tag.update(req.body);
    res.status(200).json(tag);
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ error: "Ese nombre del Tag ya existe" });
    }
    res.status(500).json({ error: err.message });
  }
};

const deleteTag = async (req, res) => {
  const tag = await Tag.findByPk(req.params.id);
  if (!tag) return res.status(404).json({ error: "Tag no encontrado" });
  await tag.destroy();
  res.status(204).send();
};
