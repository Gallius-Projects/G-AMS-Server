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

employeeRouter.put("/updateEmployee/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);

    const data = {};

    // Loop through the query parameters and add them to the filters object
    for (const [key, value] of Object.entries(req.body)) {
      if (value || value === 0 || value === "") {
        if (
          key === "unitId" ||
          key === "schoolId" ||
          key === "userHRHeadId" ||
          key === "userHRAssociateId" ||
          key === "supervisorId" ||
          key === "subUnitHeadId" ||
          key === "approvingAuthorityId"
        ) {
          data[key] = value ? parseInt(value, 10) : null;
        } else if (key === "changePass") {
          data[key] = parseInt(value, 10);
        } else if (key === "roles" || key === "positions") {
          const objValues = value;

          if (Array.isArray(objValues)) {
            data[key] = objValues.map((item) =>
              typeof item === "object" && item !== null && "id" in item
                ? parseInt(item.id, 10)
                : parseInt(item, 10),
            );
          } else {
            data[key] = JSON.parse(value);
          }
        } else {
          data[key] = value;
        }
      }
    }

    // console.log("Processed data for update:", data);

    const result = await employeeService.updateLocation(id, data);

    if (result === 0) {
      throw new NotFoundError("Location not found");
    }

    // Create a new object without the "password" property
    const LocationData = { ...result };

    res.status(201).json({
      message: "Location updated successfully",
      data: {
        ...LocationData,
      },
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
