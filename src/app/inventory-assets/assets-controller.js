import express from "express";
const assetRouter = express.Router();
import assetsService from "./assets-service.js";

assetRouter.get("/getAllAssets", async (req, res, next) => {
  try {
    const requestedPage = Math.max(1, parseInt(req.query.page, 10) || 1);

    const limit = Math.min(
      100,
      Math.max(1, parseInt(req.query.limit, 10) || 10),
    );

    const search = req.query.search?.trim() || "";

    const fetchedAssets = await assetsService.getAllAssets(
      requestedPage,
      limit,
      search,
    );

    res.status(200).json({
      success: true,
      data: fetchedAssets.result,
      pagination: {
        page: fetchedAssets.page,
        limit: fetchedAssets.limit,
        totalRecords: fetchedAssets.totalRecords,
        totalPages: fetchedAssets.totalPages,
        hasNextPage: fetchedAssets.page < fetchedAssets.totalPages,
        hasPreviousPage: fetchedAssets.page > 1,
      },
    });
  } catch (error) {
    next(error);
  }
});

assetRouter.get("/getAsset/:id", async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const fetchedAsset = await assetsService.getAssetById(id);

    res.json(fetchedAsset);
  } catch (error) {
    next(error);
  }
});

assetRouter.put("/updateAsset/:id", async (req, res, next) => {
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
        } else if (key === "roles" || key === "Assets") {
          const objValues = value;

          if (Array.isArray(objValues)) {
            data[key] = objValues.map((Asset) =>
              typeof Asset === "object" && Asset !== null && "id" in Asset
                ? parseInt(Asset.id, 10)
                : parseInt(Asset, 10),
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

    const result = await assetsService.updateAsset(id, data);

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

export default assetRouter;
