import express from "express";
const assetRouter = express.Router();
import assetsService from "./assets-service.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

assetRouter.get("/getAllAssets", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const requestedPage = req.query.requestedPage?.trim() || "";
    const limit = req.query.limit?.trim() || "";
    const search = req.query.search?.trim() || "";
    const status = req.query.status?.trim() || "";
    const categoryId = parseInt(req.query.categoryId, 10) || null;
    const officeId = parseInt(req.query.officeId, 10) || null;

    const fetchedAssets = await assetsService.getAllAssets(
      requestedPage,
      limit,
      search,
      status,
      categoryId,
      officeId,
    );

    res.status(200).json({
      success: true,
      data: fetchedAssets.data,
      pagination: {
        ...fetchedAssets.pagination,
      },
    });
  } catch (error) {
    next(error);
  }
});

assetRouter.get("/getAsset/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);
    const fetchedAsset = await assetsService.getAssetById(id);

    res.json(fetchedAsset);
  } catch (error) {
    next(error);
  }
});

assetRouter.get("/generateAssetTag", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const { officeId, categoryId, locationId } = req.query;

    if (!officeId || !categoryId || !locationId) {
      throw Error(
        { error: "Invalid office, category, or location id" },
        { status: 400 },
      );
    }

    const newAssetTag = await assetsService.generateAssetTag(
      officeId,
      categoryId,
      locationId,
    );

    res.json(newAssetTag);
  } catch (error) {
    next(error);
  }
});

assetRouter.post("/addAsset", async (req, res, next) => {
  try {
    const { name, updatedBy } = req.body;

    if (!name) {
      throw new Error({ error: "Item name is required" }, { status: 400 });
    }

    const result = await assetsService.addAsset({ ...req.body, updatedBy });

    const assetData = { ...result };

    res.status(201).json({
      message: "Asset added successfully",
      data: {
        ...assetData,
      },
    });
  } catch (error) {
    next(error);
  }
});

assetRouter.put("/updateAsset/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);

    // const data = {};

    // // Loop through the query parameters and add them to the filters object
    // for (const [key, value] of Object.entries(req.body)) {
    //   if (value || value === 0 || value === "") {
    //     if (
    //       key === "unitId" ||
    //       key === "schoolId" ||
    //       key === "userHRHeadId" ||
    //       key === "userHRAssociateId" ||
    //       key === "supervisorId" ||
    //       key === "subUnitHeadId" ||
    //       key === "approvingAuthorityId"
    //     ) {
    //       data[key] = value ? parseInt(value, 10) : null;
    //     } else if (key === "changePass") {
    //       data[key] = parseInt(value, 10);
    //     } else if (key === "roles" || key === "Assets") {
    //       const objValues = value;

    //       if (Array.isArray(objValues)) {
    //         data[key] = objValues.map((Asset) =>
    //           typeof Asset === "object" && Asset !== null && "id" in Asset
    //             ? parseInt(Asset.id, 10)
    //             : parseInt(Asset, 10),
    //         );
    //       } else {
    //         data[key] = JSON.parse(value);
    //       }
    //     } else {
    //       data[key] = value;
    //     }
    //   }
    // }

    // console.log("Processed data for update:", data);

    const result = await assetsService.updateAsset(id, req.body);

    if (result === 0) {
      throw new NotFoundError("Asset not found");
    }

    // Create a new object without the "password" property
    const assetData = { ...result };

    res.status(201).json({
      message: "Assets updated successfully",
      data: {
        ...assetData,
      },
    });
  } catch (error) {
    next(error);
  }
});

assetRouter.delete("/deleteAsset/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const deletedAsset = await assetsService.deleteAssetById(id);

    res.json(deletedAsset);
  } catch (error) {
    next(error);
  }
});

assetRouter.get("/getAllTransactions", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const requestedPage = req.query.requestedPage?.trim() || "";
    const limit = req.query.limit?.trim() || "";
    const search = req.query.search?.trim() || "";
    const actionCode = req.query.actionCode?.trim() || "";

    const fetchedTransactions = await assetsService.getAllTransactions(
      requestedPage,
      limit,
      search,
      actionCode,
    );

    res.status(200).json({
      success: true,
      data: fetchedTransactions.data,
      pagination: {
        ...fetchedTransactions.pagination,
      },
    });
  } catch (error) {
    next(error);
  }
});

export default assetRouter;
