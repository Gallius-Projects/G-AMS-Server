import assetsDao from "./assets-dao.js";
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
  verifyToken,
} from "../../../utils/auth.utils.js";

import jwt from "jsonwebtoken";

import "dotenv/config";

// =====================================================

async function getAllAssets(requestedPage, limit, search, status, categoryId) {
  try {
    const fetchedAssets = await assetsDao.getAllAssets(
      requestedPage,
      limit,
      search,
      status,
      categoryId,
    );

    return fetchedAssets;
  } catch (error) {
    throw error;
  }
}

async function getAssetById(id) {
  try {
    const fetchedAsset = await assetsDao.getAssetById(id);

    return fetchedAsset;
  } catch (error) {
    throw error;
  }
}

async function generateAssetTag(officeId, categoryId, locationId) {
  try {
    const newAssetTag = await assetsDao.generateAssetTag(
      officeId,
      categoryId,
      locationId,
    );

    return newAssetTag;
  } catch (error) {
    throw error;
  }
}

async function addAsset(assetDetails) {
  try {
    const newlyCreatedAsset = await assetsDao.addAsset(assetDetails);

    return newlyCreatedAsset;
  } catch (error) {
    throw error;
  }
}

export default {
  getAllAssets,
  getAssetById,
  generateAssetTag,
  addAsset,
};
