import { error } from "node:console";
import assetsDao from "./assets-dao.js";

import "dotenv/config";

// =====================================================

async function getAllAssets(
  requestedPage,
  limit,
  search,
  status,
  categoryId,
  officeId,
) {
  try {
    const fetchedAssets = await assetsDao.getAllAssets(
      requestedPage,
      limit,
      search,
      status,
      categoryId,
      officeId,
    );

    return fetchedAssets;
  } catch (error) {
    throw error;
  }
}

async function getAsset(id) {
  try {
    const fetchedAsset = await assetsDao.getAsset(id);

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

async function addAsset(assetDetails, user) {
  try {
    const newlyCreatedAsset = await assetsDao.addAsset(assetDetails, user);

    return newlyCreatedAsset;
  } catch (error) {
    throw error;
  }
}

async function updateAsset(id, assetDetails, user) {
  try {
    const updatedAsset = await assetsDao.updateAsset(id, assetDetails, user);

    return updatedAsset;
  } catch (error) {
    throw error;
  }
}

async function uploadFiles(assetId, files, user) {
  try {
    const updatedAsset = await assetsDao.uploadFiles(assetId, files, user);

    return updatedAsset;
  } catch (error) {
    throw error;
  }
}

async function getFile(fileId) {
  try {
    const fileDetails = await assetsDao.getFile(fileId);

    return fileDetails;
  } catch (error) {
    throw error;
  }
}

async function deleteUnnecessaryFiles() {
  try {
    const deletedFiles = await assetsDao.deleteUnnecessaryFiles();

    return deletedFiles;
  } catch (error) {
    throw error;
  }
}

async function getAllTransactions(requestedPage, limit, search, actionCode) {
  try {
    const fetchedAssets = await assetsDao.getAllTransactions(
      requestedPage,
      limit,
      search,
      actionCode,
    );

    return fetchedAssets;
  } catch (error) {
    throw error;
  }
}

export default {
  getAllAssets,
  getAsset,
  generateAssetTag,
  addAsset,
  updateAsset,
  uploadFiles,
  getFile,
  deleteUnnecessaryFiles,
  getAllTransactions,
};
