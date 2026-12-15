import express from "express";
const positionsRouter = express.Router();
import positionsService from "./positions-service.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

positionsRouter.get("/getAllPositions", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";

    const fetchedPositions = await positionsService.getAllPositions(search);

    res.json(fetchedPositions);
  } catch (error) {
    next(error);
  }
});

positionsRouter.get("/getPosition/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedPosition = await positionsService.getPosition(id);

    res.json(fetchedPosition);
  } catch (error) {
    next(error);
  }
});

positionsRouter.post("/addPosition", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await positionsService.addPosition(req.body, user);

    res.status(201).json({
      message: "Position updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

positionsRouter.put("/updatePosition/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await positionsService.updatePosition(id, req.body, user);

    res.status(201).json({
      message: "Position updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

positionsRouter.delete("/deletePosition/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const deletedPosition = await positionsService.deletePosition(id, user);

    res.json(deletedPosition);
  } catch (error) {
    next(error);
  }
});

export default positionsRouter;
