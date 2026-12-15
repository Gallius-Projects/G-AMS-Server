import express from "express";
const rolesRouter = express.Router();
import rolesService from "./roles-service.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

rolesRouter.get("/getAllRoles", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";

    const fetchedRoles = await rolesService.getAllRoles(search);

    res.json(fetchedRoles);
  } catch (error) {
    next(error);
  }
});

rolesRouter.get("/getRole/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedRole = await rolesService.getRole(id);

    res.json(fetchedRole);
  } catch (error) {
    next(error);
  }
});

rolesRouter.post("/addRole", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await rolesService.addRole(req.body, user);

    res.status(201).json({
      message: "Role updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

rolesRouter.put("/updateRole/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await rolesService.updateRole(id, req.body, user);

    res.status(201).json({
      message: "Role updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

rolesRouter.delete("/deleteRole/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const deletedRole = await rolesService.deleteRole(id, user);

    res.json(deletedRole);
  } catch (error) {
    next(error);
  }
});

export default rolesRouter;
