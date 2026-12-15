import positionsDao from "./positions-dao.js";
import "dotenv/config";

// =====================================================

async function getAllPositions(search) {
  try {
    const positions = await positionsDao.getAllPositions(search);

    return positions;
  } catch (error) {
    throw error;
  }
}

async function getPosition(id) {
  try {
    const position = await positionsDao.getPosition(id);

    return position;
  } catch (error) {
    throw error;
  }
}

async function addPosition(data, user) {
  try {
    const addedPosition = await positionsDao.addPosition(data, user);

    return addedPosition;
  } catch (error) {
    throw error;
  }
}

async function updatePosition(id, data, user) {
  try {
    const updatedPosition = await positionsDao.updatePosition(id, data, user);

    return updatedPosition;
  } catch (err) {
    console.error("Error updating position", err);
    throw err;
  }
}

async function deletePosition(id, user) {
  try {
    const deletedPosition = await positionsDao.deletePosition(id, user);

    return deletedPosition;
  } catch (err) {
    console.error("Error with deleting position", err);
    throw err;
  }
}

export default {
  getAllPositions,
  getPosition,
  addPosition,
  updatePosition,
  deletePosition,
};
