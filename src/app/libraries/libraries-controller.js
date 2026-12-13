import express from "express";
const librariesRouter = express.Router();
import librariesService from "./libraries-service.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

librariesRouter.get("/getAllDepartments", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const search = req.query.search?.trim() || "";

    const fetchedDepartments = await librariesService.getAllDepartments(search);

    res.json(fetchedDepartments);
  } catch (error) {
    next(error);
  }
});

librariesRouter.get("/getDepartment/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);
    const fetchedDepartment = await librariesService.getDepartment(id);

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
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);
    const deletedDepartment = await librariesService.deleteDepartment(id);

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

librariesRouter.get("/getCategory/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);

    const fetchedCategories = await librariesService.getCategory(id);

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
    const deletedCategory = await librariesService.deleteCategory(id);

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
    const fetchedBrand = await librariesService.getBrand(id);

    res.json(fetchedBrand);
  } catch (error) {
    next(error);
  }
});

librariesRouter.post("/addBrand", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await librariesService.addBrand(req.body, user);

    res.status(200).json({
      message: "Brand added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateBrand/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await librariesService.updateBrand(id, req.body, user);

    res.status(201).json({
      message: "Brand updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.delete("/deleteBrand/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedBrand = await librariesService.deleteBrand(id);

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
    const fetchedLocation = await librariesService.getLocation(id);

    res.json(fetchedLocation);
  } catch (error) {
    next(error);
  }
});

librariesRouter.post("/addLocation", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await librariesService.addLocation(req.body, user);

    res.status(200).json({
      message: "Location added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateLocation/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await librariesService.updateLocation(id, req.body, user);

    res.status(201).json({
      message: "Location updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.delete("/deleteLocation/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedLocation = await librariesService.deleteLocation(id);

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
    const fetchedOffice = await librariesService.getOffice(id);

    res.json(fetchedOffice);
  } catch (error) {
    next(error);
  }
});

librariesRouter.post("/addOffice", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await librariesService.addOffice(req.body, user);

    res.status(200).json({
      message: "Office added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateOffice/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await librariesService.updateOffice(id, req.body, user);

    res.status(201).json({
      message: "Office updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.delete("/deleteOffice/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedOffice = await librariesService.deleteOffice(id);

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
    const fetchedSupplier = await librariesService.getSupplier(id);

    res.json(fetchedSupplier);
  } catch (error) {
    next(error);
  }
});

librariesRouter.post("/addSupplier", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const result = await librariesService.addSupplier(req.body, user);

    res.status(200).json({
      message: "Supplier added successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.put("/updateSupplier/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await librariesService.updateSupplier(id, req.body, user);

    res.status(201).json({
      message: "Supplier updated successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

librariesRouter.delete("/deleteSupplier/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedSupplier = await librariesService.deleteSupplier(id);

    res.json(deletedSupplier);
  } catch (error) {
    next(error);
  }
});

export default librariesRouter;
