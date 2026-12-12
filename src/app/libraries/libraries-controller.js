import express from "express";
const librariesRouter = express.Router();
import librariesService from "./libraries-service.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

librariesRouter.get("/getAllDepartments", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";

    const fetchedDepartments = await librariesService.getAllDepartments(search);

    res.json(fetchedDepartments);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getDepartment/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedDepartment = await librariesService.getDepartmentById(id);

    res.json(fetchedDepartment);
  } catch (error) {
    next(error);
  }
});

librariesRouter.post("/addDepartment", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await librariesService.addDepartment(req.body, user);

    res.status(200).json({
      message: "Department added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateDepartment/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await librariesService.updateDepartment(id, req.body, user);

    res.status(201).json({
      message: "Location updated successfully",
      data: {
        ...result,
      },
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.delete("/deleteDepartment/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedDepartment = await librariesService.deleteDepartmentById(id);

    res.json(deletedDepartment);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getAllCategories", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";

    const fetchedCategories = await librariesService.getAllCategories(search);

    res.json(fetchedCategories);
  } catch (error) {
    next(error);
  }
});

librariesRouter.post("/addCategory", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await librariesService.addCategory(req.body, user);

    res.status(200).json({
      message: "Category added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateCategory/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await librariesService.updateCategory(id, req.body, user);

    res.status(201).json({
      message: "Category updated successfully",
      data: {
        ...result,
      },
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.delete("/deleteCategory/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedCategory = await librariesService.deleteCategoryById(id);

    res.json(deletedCategory);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getAllBrands", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";
    const fetchedBrands = await librariesService.getAllBrands(search);

    res.json(fetchedBrands);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getBrand/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedBrand = await librariesService.getBrandById(id);

    res.json(fetchedBrand);
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateBrand/:id", async (req, res, next) => {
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

    const result = await librariesService.updateBrand(id, data);

    if (result === 0) {
      throw new NotFoundError("Brand not found");
    }

    // Create a new object without the "password" property
    const brandData = { ...result };

    res.status(201).json({
      message: "Brand updated successfully",
      data: {
        ...brandData,
      },
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.delete("/deleteBrand/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedBrand = await librariesService.deleteBrandById(id);

    res.json(deletedBrand);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getAllLocations", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";

    const fetchedLocations = await librariesService.getAllLocations(search);

    res.json(fetchedLocations);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getLocation/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedLocation = await librariesService.getLocationById(id);

    res.json(fetchedLocation);
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateLocation/:id", async (req, res, next) => {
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

librariesRouter.delete("/deleteLocation/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedLocation = await librariesService.deleteLocationById(id);

    res.json(deletedLocation);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getAllOffices", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";

    const fetchedOffices = await librariesService.getAllOffices(search);

    res.json(fetchedOffices);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getOffice/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedOffice = await librariesService.getOfficeById(id);

    res.json(fetchedOffice);
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateOffice/:id", async (req, res, next) => {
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

librariesRouter.delete("/deleteOffice/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedOffice = await librariesService.deleteOfficeById(id);

    res.json(deletedOffice);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getAllSuppliers", async (req, res, next) => {
  try {
    const search = req.query.search?.trim() || "";

    const fetchedSuppliers = await librariesService.getAllSuppliers(search);

    res.json(fetchedSuppliers);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getSupplier/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedSupplier = await librariesService.getSupplierById(id);

    res.json(fetchedSupplier);
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateSupplier/:id", async (req, res, next) => {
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

librariesRouter.delete("/deleteSupplier/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedSupplier = await librariesService.deleteSupplierById(id);

    res.json(deletedSupplier);
  } catch (error) {
    next(error);
  }
});

export default librariesRouter;
