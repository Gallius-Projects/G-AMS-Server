import express from "express";
const departmentRouter = express.Router();
import authService from "./departments-service.js";
import sendEmail from "../../middlewares/emailSender.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

departmentRouter.get("/getAllDepartments", async (req, res, next) => {
  try {
    const fetchedDepartments = await librariesService.getAllDepartments();

    res.json(fetchedDepartments);
  } catch (error) {
    next(error);
  }
});

departmentRouter.get("/getDepartment/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedDepartment = await librariesService.getDepartmentById(id);

    res.json(fetchedDepartment);
  } catch (error) {
    next(error);
  }
});

departmentRouter.put("/updateDepartment/:id", async (req, res, next) => {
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

    const result = await librariesService.updateLocation(id, data);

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

departmentRouter.delete("/deleteDepartment/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedDepartment = await librariesService.deleteDepartmentById(id);

    res.json(deletedDepartment);
  } catch (error) {
    next(error);
  }
});

export default authRouter;
