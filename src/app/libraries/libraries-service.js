import librariesDao from "./libraries-dao.js";
// const fs = require("fs");
import "dotenv/config";

async function getAllDepartments(search) {
  try {
    const fetchedDepartments = await librariesDao.getAllDepartments(search);

    return fetchedDepartments;
  } catch (error) {
    throw error;
  }
}

async function addDepartment(data, user) {
  try {
    const createdDepartment = await librariesDao.addDepartment(data, user);

    return createdDepartment;
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}
async function updateDepartment(id, data, user) {
  try {
    const updateDepartment = await librariesDao.updateDepartment(
      id,
      data,
      user,
    );

    return updateDepartment;
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}

async function getAllCategories(search) {
  try {
    const fetchedCategories = await librariesDao.getAllCategories(search);

    return fetchedCategories;
  } catch (error) {
    throw error;
  }
}

async function addCategory(data, user) {
  try {
    const createdCategory = await librariesDao.addCategory(data, user);

    return createdCategory;
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}
async function updateCategory(id, data, user) {
  try {
    const updateCategory = await librariesDao.updateCategory(id, data, user);

    return updateCategory;
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}

async function getAll() {
  try {
    const fetchedUsers = await librariesDao.getAllUsers();

    return fetchedUsers;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

async function getUserById(uid) {
  try {
    const fetchedUser = await librariesDao.getUserById(uid);

    return fetchedUser;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

async function deleteUserById(uid) {
  try {
    const deletedUser = await librariesDao.deleteUserById(uid);

    return deletedUser;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

async function getAllBrands() {
  try {
    const fetchedBrands = await librariesDao.getAllBrands();

    return fetchedBrands;
  } catch (error) {
    throw error;
  }
}

async function getAllLocations(search) {
  try {
    const fetchedLocations = await librariesDao.getAllLocations(search);

    return fetchedLocations;
  } catch (error) {
    throw error;
  }
}

async function getAllOffices(search) {
  try {
    const fetchedOffices = await librariesDao.getAllOffices(search);

    return fetchedOffices;
  } catch (error) {
    throw error;
  }
}

async function getAllSuppliers(search) {
  try {
    const fetchedSuppliers = await librariesDao.getAllSuppliers(search);

    return fetchedSuppliers;
  } catch (error) {
    throw error;
  }
}

export default {
  getAllDepartments,
  addDepartment,
  updateDepartment,
  getAllCategories,
  addCategory,
  updateCategory,
  getAll,
  getUserById,
  deleteUserById,
  getAllBrands,
  getAllLocations,
  getAllOffices,
  getAllSuppliers,
};
