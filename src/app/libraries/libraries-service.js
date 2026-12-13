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

async function getDepartment(id) {
  try {
    const fetcheDepartment = await librariesDao.getDepartment(id);

    return fetcheDepartment;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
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

async function deleteDepartment(id, user) {
  try {
    const deletedDepartment = await librariesDao.deleteDepartment(id, user);

    return deletedDepartment;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

/* ============================================================ */

async function getAllCategories(search) {
  try {
    const fetchedCategories = await librariesDao.getAllCategories(search);

    return fetchedCategories;
  } catch (error) {
    throw error;
  }
}

async function getCategory(id) {
  try {
    const fetchedCategory = await librariesDao.getCategory(id);

    return fetchedCategory;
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

async function deleteCategory(id, user) {
  try {
    const deletedCategory = await librariesDao.deleteCategory(id, user);

    return deletedCategory;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

/* ============================================================ */

async function getAllBrands() {
  try {
    const fetchedBrands = await librariesDao.getAllBrands();

    return fetchedBrands;
  } catch (error) {
    throw error;
  }
}

async function getBrand(id) {
  try {
    const fetchedBrand = await librariesDao.getBrand(id);

    return fetchedBrand;
  } catch (error) {
    throw error;
  }
}

async function addBrand(data, user) {
  try {
    const createdBrand = await librariesDao.addBrand(data, user);

    return createdBrand;
  } catch (error) {
    console.error("Error updating brand", error);
    throw error;
  }
}

async function updateBrand(id, data, user) {
  try {
    const updatedBrand = await librariesDao.updateBrand(id, data, user);

    return updatedBrand;
  } catch (error) {
    console.error("Error updating brand", error);
    throw error;
  }
}

async function deleteBrand(id, user) {
  try {
    const deletedBrand = await librariesDao.deleteBrand(id, user);

    return deletedBrand;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

/* ============================================================ */

async function getAllLocations(search) {
  try {
    const fetchedLocations = await librariesDao.getAllLocations(search);

    return fetchedLocations;
  } catch (error) {
    throw error;
  }
}

async function getLocation(id) {
  try {
    const fetchedLocation = await librariesDao.getLocation(id);

    return fetchedLocation;
  } catch (error) {
    throw error;
  }
}

async function addLocation(data, user) {
  try {
    const createdLocation = await librariesDao.addLocation(data, user);

    return createdLocation;
  } catch (error) {
    console.error("Error updating Location", error);
    throw error;
  }
}

async function updateLocation(id, data, user) {
  try {
    const updatedLocation = await librariesDao.updateLocation(id, data, user);

    return updatedLocation;
  } catch (error) {
    console.error("Error updating Location", error);
    throw error;
  }
}

async function deleteLocation(id, user) {
  try {
    const deletedLocation = await librariesDao.deleteLocation(id, user);

    return deletedLocation;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

/* ============================================================ */

async function getAllOffices(search) {
  try {
    const fetchedOffices = await librariesDao.getAllOffices(search);

    return fetchedOffices;
  } catch (error) {
    throw error;
  }
}

async function getOffice(id) {
  try {
    const fetchedOffice = await librariesDao.getOffice(id);

    return fetchedOffice;
  } catch (error) {
    throw error;
  }
}

async function addOffice(data, user) {
  try {
    const createdOffice = await librariesDao.addOffice(data, user);

    return createdOffice;
  } catch (error) {
    console.error("Error updating Office", error);
    throw error;
  }
}

async function updateOffice(id, data, user) {
  try {
    const updatedOffice = await librariesDao.updateOffice(id, data, user);

    return updatedOffice;
  } catch (error) {
    console.error("Error updating Office", error);
    throw error;
  }
}

async function deleteOffice(id, user) {
  try {
    const deletedOffice = await librariesDao.deleteOffice(id, user);

    return deletedOffice;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

/* ============================================================ */

async function getAllSuppliers(search) {
  try {
    const fetchedSuppliers = await librariesDao.getAllSuppliers(search);

    return fetchedSuppliers;
  } catch (error) {
    throw error;
  }
}

async function getSupplier(id) {
  try {
    const fetchedSupplier = await librariesDao.getSupplier(id);

    return fetchedSupplier;
  } catch (error) {
    throw error;
  }
}

async function addSupplier(data, user) {
  try {
    const createdSupplier = await librariesDao.addSupplier(data, user);

    return createdSupplier;
  } catch (error) {
    console.error("Error updating Supplier", error);
    throw error;
  }
}

async function updateSupplier(id, data, user) {
  try {
    const updatedSupplier = await librariesDao.updateSupplier(id, data, user);

    return updatedSupplier;
  } catch (error) {
    console.error("Error updating Supplier", error);
    throw error;
  }
}

async function deleteSupplier(id, user) {
  try {
    const deletedSupplier = await librariesDao.deleteSupplier(id, user);

    return deletedSupplier;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

export default {
  getAllDepartments,
  getDepartment,
  addDepartment,
  updateDepartment,
  deleteDepartment,
  getAllCategories,
  getCategory,
  addCategory,
  updateCategory,
  deleteCategory,
  getAllBrands,
  getBrand,
  addBrand,
  updateBrand,
  deleteBrand,
  getAllLocations,
  getLocation,
  addLocation,
  updateLocation,
  deleteLocation,
  getAllOffices,
  getOffice,
  addOffice,
  updateOffice,
  deleteOffice,
  getAllSuppliers,
  getSupplier,
  addSupplier,
  updateSupplier,
  deleteSupplier,
};
