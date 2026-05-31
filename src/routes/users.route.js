
const { Router } = require("express");
const {
  getUsers,
  getUserById,
  createUser,
  updateUser,
} = require("../controllers/users.controller");
const { User } = require("../db/models");
const mw = require("../middlewares/existe.middleware");
const schemaValidator = require("../middlewares/schemaValidator");
const userSchema = require("../schemas/user.schema");
const route = Router();

route.get("/users", getUsers);

route.get(
  "/users/:id",
  mw.validaPathParameterMiddleware,
  mw.validaExisteMiddleware(User),
  getUserById,
);

route.post("/users", schemaValidator(userSchema.createSchema), createUser);

route.put(
  "/users/:id",
  mw.validaPathParameterMiddleware,
  mw.validaExisteMiddleware(User),
  schemaValidator(userSchema.updateSchema),
  updateUser,
);

module.exports = route;
