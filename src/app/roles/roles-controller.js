import express from "express";
const rolesRouter = express.Router();
import rolesService from "./roles-service.js";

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
    const fetchedRole = await rolesService.getRoleById(id);

    res.json(fetchedRole);
  } catch (error) {
    next(error);
  }
});

rolesRouter.put("/updateRole/:id", async (req, res, next) => {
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

    const result = await rolesService.updateRole(id, data);

    if (result === 0) {
      throw new NotFoundError("Role not found");
    }

    // Create a new object without the "password" property
    const roleData = { ...result };

    res.status(201).json({
      message: "Role updated successfully",
      data: {
        ...roleData,
      },
    });
  } catch (error) {
    next(error);
  }
});

rolesRouter.delete("/deleteRole/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedRole = await rolesService.deleteRoleById(id);

    res.json(deletedRole);
  } catch (error) {
    next(error);
  }
});

export default rolesRouter;
