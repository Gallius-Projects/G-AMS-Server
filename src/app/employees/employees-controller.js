import express from "express";
const employeeRouter = express.Router();
import employeeService from "./employees-service.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

employeeRouter.get("/getAllEmployees", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const search = req.query.search?.trim() || "";
    const departmentId = parseInt(req.query.departmentId, 10) || null;
    const positionId = parseInt(req.query.positionId, 10) || null;
    const officeId = parseInt(req.query.officeId, 10) || null;
    const status = req.query.status?.trim() || "";

    const fetchedEmployees = await employeeService.getAllEmployees(
      search,
      departmentId,
      positionId,
      officeId,
      status,
    );

    res.json(fetchedEmployees);
  } catch (error) {
    next(error);
  }
});

employeeRouter.get("/getEmployee/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedEmployee = await employeeService.getEmployeeById(id);

    res.json(fetchedEmployee);
  } catch (error) {
    next(error);
  }
});

employeeRouter.post("/addEmployee", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await employeeService.addEmployee(req.body, user);

    res.status(201).json({
      message: "Location updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

employeeRouter.put("/updateEmployee/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await employeeService.updateEmployee(id, req.body, user);

    res.status(204).json({
      message: "Employee updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

employeeRouter.delete("/deleteEmployee/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedEmployee = await employeeService.deleteEmployeeById(id);

    res.json(deletedEmployee);
  } catch (error) {
    next(error);
  }
});

export default employeeRouter;
