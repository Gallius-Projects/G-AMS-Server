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

async function updateAsset(id, assetDetails) {
  try {
    const updatedAsset = await assetsDao.updateAsset(id, assetDetails);

    return updatedAsset;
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
  getAssetById,
  generateAssetTag,
  addAsset,
  updateAsset,
  getAllTransactions,
};
