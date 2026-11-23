import librariesDao from "./libraries-dao.js";
// const fs = require("fs");
import "dotenv/config";

async function getAllCategories() {
  try {
    const fetchedCategories = await librariesDao.getAllCategories();

    return fetchedCategories;
  } catch (error) {
    throw error;
  }
}

async function update(uid, data) {
  try {
    const userDetails = await librariesDao.getUserById(uid);

    const prevUserSignPaths = {
      signature: userDetails?.signaturePath,
      initial: userDetails?.initialsPath,
    };

    // Change Password - (admin side)
    if (data.newPassword) {
      data.password = await bcrypt.hash(data.newPassword, 10);
    }

    // Handle face data if provided
    let faceDataFields = {};

    // Clear existing face data if requested
    if (data.clearExistingFaceData === "true") {
      faceDataFields = {
        faceData: null,
        faceDescriptor: null,
        faceDataFront: null,
        faceDataLeft: null,
        faceDataRight: null,
        faceDataTilt: null,
        faceDescriptorFront: null,
        faceDescriptorLeft: null,
        faceDescriptorRight: null,
        faceDescriptorTilt: null,
      };
    }

    if (data.faceData) {
      try {
        const parsedFaceData = JSON.parse(data.faceData);

        // Extract face data for each angle (this will override the cleared data above)
        if (parsedFaceData.front) {
          faceDataFields.faceData = parsedFaceData.front.image;
          faceDataFields.faceDescriptor = JSON.stringify(
            parsedFaceData.front.descriptor,
          );
          faceDataFields.faceDataFront = parsedFaceData.front.image;
          faceDataFields.faceDescriptorFront = JSON.stringify(
            parsedFaceData.front.descriptor,
          );
        }

        if (parsedFaceData.left) {
          faceDataFields.faceDataLeft = parsedFaceData.left.image;
          faceDataFields.faceDescriptorLeft = JSON.stringify(
            parsedFaceData.left.descriptor,
          );
        }

        if (parsedFaceData.right) {
          faceDataFields.faceDataRight = parsedFaceData.right.image;
          faceDataFields.faceDescriptorRight = JSON.stringify(
            parsedFaceData.right.descriptor,
          );
        }

        if (parsedFaceData.tilt) {
          faceDataFields.faceDataTilt = parsedFaceData.tilt.image;
          faceDataFields.faceDescriptorTilt = JSON.stringify(
            parsedFaceData.tilt.descriptor,
          );
        }
      } catch (error) {
        console.error("Error parsing face data:", error);
        // Continue without face data if parsing fails
      }
    }

    const updatedUser = await accountsDao.updateUser(uid, {
      ...data,
      ...faceDataFields,
      ...((sign || data.sign) && {
        signaturePath:
          data.sign === "delete"
            ? null
            : data.sign
              ? data.sign
              : `/eSignatures/signatures/${sign.filename}`,
      }),
      ...((initial || data.initial) && {
        initialsPath:
          data.initial === "delete"
            ? null
            : data.initial
              ? data.initial
              : `/eSignatures/initials/${initial.filename}`,
      }),
    });

    return updatedUser;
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

async function getAllDepartments() {
  try {
    const fetchedDepartments = await librariesDao.getAllDepartments();

    return fetchedDepartments;
  } catch (error) {
    throw error;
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

async function getAllLocations() {
  try {
    const fetchedLocations = await librariesDao.getAllLocations();

    return fetchedLocations;
  } catch (error) {
    throw error;
  }
}

async function getAllOffices() {
  try {
    const fetchedOffices = await librariesDao.getAllOffices();

    return fetchedOffices;
  } catch (error) {
    throw error;
  }
}

async function getAllSuppliers() {
  try {
    const fetchedSuppliers = await librariesDao.getAllSuppliers();

    return fetchedSuppliers;
  } catch (error) {
    throw error;
  }
}

export default {
  getAllCategories,
  update,
  getAll,
  getUserById,
  getAllDepartments,
  deleteUserById,
  getAllBrands,
  getAllLocations,
  getAllOffices,
  getAllSuppliers,
};
