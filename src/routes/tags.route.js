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

route.get("/tags", getTags);

route.get(
  "/tags/:id",
  mw.validaPathParameterMiddleware,
  mw.validaExisteMiddleware(Tag),
  getTagById,
);

route.post("/tags", createTag);

route.put(
  "/tags/:id",
  mw.validaPathParameterMiddleware,
  mw.validaExisteMiddleware(Tag),
  updateTag,
);

route.delete(
  "/tags/:id",
  mw.validaPathParameterMiddleware,
  mw.validaExisteMiddleware(Tag),
  deleteTag,
);

module.exports = route;
