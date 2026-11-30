import { Router } from "express";
import Joi from "joi";
import { authenticate } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";
import { requireRole } from "../middlewares/rbac.js";

const idSchema = Joi.object({
  id: Joi.string().hex().length(24).required()
});

const querySchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(20)
});

export const createResourceRoutes = (controller, schemas, options = {}) => {
  const router = Router();
  const { mutatingRoles } = options;
  const protectMutation =
    mutatingRoles && mutatingRoles.length
      ? requireRole(...mutatingRoles)
      : (_req, _res, next) => next();

  router.use(authenticate);
  router.get("/", validate(querySchema, "query"), controller.list);
  router.post("/", protectMutation, validate(schemas.create), controller.create);
  router.get("/:id", validate(idSchema, "params"), controller.get);
  router.patch(
    "/:id",
    protectMutation,
    validate(idSchema, "params"),
    validate(schemas.update),
    controller.update
  );
  router.delete(
    "/:id",
    protectMutation,
    validate(idSchema, "params"),
    controller.remove
  );
  return router;
};
