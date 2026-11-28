import assetsDao from "./assets-dao.js";
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../../../utils/auth.utils.js";

import jwt from "jsonwebtoken";

import "dotenv/config";

// =====================================================

async function getAllAssets(search) {
  try {
    const fetchedAssets = await assetsDao.getAllAssets(search);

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

async function refresh(refreshToken) {
  try {
    if (!refreshToken) {
      const error = new Error("Unauthorized");
      error.statusCode = 401;
      throw error;
    }

    const hashedRefreshToken = await hashRefreshToken(refreshToken);

    const foundUser = await assetsDao.getUserByRefreshToken(hashedRefreshToken);

    if (!foundUser) {
      const error = new Error("Forbidden");
      error.statusCode = 403;
      throw error;
    }

    const accessToken = generateAccessToken({
      username: foundUser.username,
      role: foundUser.role,
    });

    return { accessToken };
  } catch (err) {
    console.error("Error with refresh", err);
    throw err;
  }
}

async function revokeRefreshToken(refreshToken) {
  try {
    const hashedRefreshToken = hashRefreshToken(refreshToken);

    const revoked = await assetsDao.revokeRefreshToken(hashedRefreshToken);

    return revoked;
  } catch (err) {
    console.error("Error with refresh", err);
    throw err;
  }
}

export default {
  getAllAssets,
  getAssetById,
  generateAssetTag,
  addAsset,
  refresh,
  revokeRefreshToken,
};
