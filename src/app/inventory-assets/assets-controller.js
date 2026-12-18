import express from "express";
const assetRouter = express.Router();
import assetsService from "./assets-service.js";
import { getAuthUser } from "../../../utils/auth.utils.js";
import uploadFiles from "../../middlewares/multer.js";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const uploadPath = path.resolve(__dirname, "../../files");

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
    const fetchedAsset = await assetsService.getAsset(id);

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
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const { name } = req.body;

    if (!name) {
      throw new Error({ error: "Item name is required" }, { status: 400 });
    }

    const result = await assetsService.addAsset(req.body, user);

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
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await assetsService.updateAsset(id, req.body, user);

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

assetRouter.post("/uploadFiles/:id", uploadFiles, async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      throw Object.assign(new Error("Unauthorized access"), {
        statusCode: 401,
      });
    }

    const id = parseInt(req.params.id, 10);

    const result = await assetsService.uploadFiles(id, req.files, user);

    res.status(201).json({
      message: "Files uploaded successfully",
      data: result,
    });
  } catch (error) {
    next(error);
  }
});

assetRouter.get("/filepreview/:id", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      return res.status(401).json({
        message: "Unauthorized access",
      });
    }

    const fileId = Number(req.params.id);

    if (!Number.isSafeInteger(fileId) || fileId <= 0) {
      return res.status(400).json({
        message: "Invalid file ID",
      });
    }

    const fileData = await assetsService.getFile(fileId);

    if (!fileData) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    // Validate the user's permission to access file.assetId here.

    if (!["image/png", "image/jpeg"].includes(fileData.mimeType)) {
      return res.status(415).json({
        message: "File preview is not supported",
      });
    }

    res.setHeader("X-Content-Type-Options", "nosniff");
    res.setHeader("Cache-Control", "private, no-store");

    res.type(fileData.mimeType);

    res.sendFile(
      path.basename(fileData.fileName),
      {
        root: uploadPath,
      },
      (err) => {
        if (err) next(err);
      },
    );
  } catch (error) {
    next(error);
  }
});

assetRouter.delete("/deleteUnnecessaryFiles", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      return res.status(401).json({
        message: "Unauthorized access",
      });
    }

    const fileData = await assetsService.deleteUnnecessaryFiles();

    if (!fileData) {
      return res.status(404).json({
        message: "File not found",
      });
    }

    res.json({ message: "Done clearing file storage" });
  } catch (error) {
    next(error);
  }
});

assetRouter.get("/filedownload/:id/", async (req, res, next) => {
  try {
    const user = getAuthUser(req);
    if (!user) {
      return res.status(401).json({
        message: "Unauthorized access",
      });
    }

    const fileId = Number(req.params.id);

    if (!Number.isSafeInteger(fileId) || fileId <= 0) {
      return res.status(400).json({
        message: "Invalid file ID",
      });
    }

    const fileData = await assetsService.getFile(fileId);

    if (!fileData) {
      const error = new Error("File not found");
      error.status = 404;

      throw error;
    }

    // Validate the user's permission to access file.assetId here.
    const filePath = path.join(uploadPath, path.basename(fileData.fileName));

    res.setHeader("Cache-Control", "private, no-store");

    res.download(filePath, fileData.originalName, (err) => {
      if (err) next(err);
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
