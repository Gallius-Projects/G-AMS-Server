import accountsDao from "./accounts-dao.js";
import bcrypt from "bcrypt";

import "dotenv/config";

function generateRandomPassword(length = 10) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789!@#$%^&*()";
  let password = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * chars.length);
    password += chars[randomIndex];
  }
  return password;
}

// =====================================================

async function registerUser(body) {
  try {
    const existingUser = await accountsDao.getUserByEmail(body.email);
    if (existingUser) {
      const error = new Error("Email already exists");
      error.statusCode = 409;
      throw error;
    }

    let school;
    let unit;

    if (body.schoolId) {
      school = await accountsDao.getSchoolByID(body.schoolId);

      if (!school) {
        const error = new Error("No school found for that school id");
        error.statusCode = 404;
        throw error;
      }
    }

    if (body.unitId) {
      unit = await accountsDao.getUnitByID(body.unitId);

      if (!unit) {
        const error = new Error("No Unit found for that unit id");
        error.statusCode = 404;
        throw error;
      }
    }

    const generatedPassword = generateRandomPassword();

    // const encryptedPassword = encrypt(generatedPassword, keyHex);

    const encryptedPassword = await bcrypt.hash(generatedPassword, 10);

    // Process face data if provided
    let faceDataFields = {};
    if (body.faceData) {
      try {
        const parsedFaceData = JSON.parse(body.faceData);

        // Extract face data for each angle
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

    const createdUser = await accountsDao.createUser({
      ...body,
      password: encryptedPassword,
      changePass: 1,
      // Set default work schedule times if not provided

      ...faceDataFields,
      ...(sign && {
        signaturePath: `/eSignatures/signatures/${sign.filename}`,
      }),
      ...(initial && {
        initialsPath: `/eSignatures/initials/${initial.filename}`,
      }),
    });

    return {
      ...createdUser,
      password: generatedPassword,
      ...(body.schoolId && { school }),
      ...(body.unitId && { unit }),
    };
  } catch (error) {
    throw error;
  }
}

async function updateUser(uid, data) {
  try {
    const userDetails = await accountsDao.getUserById(uid);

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

async function updateUserStatus(uid) {
  try {
    const fetchedUser = await accountsDao.getUserById(uid);

    newUserStatus = fetchedUser.status === 1 ? 0 : 1;

    const updatedUser = await accountsDao.updateUserStatus(uid, newUserStatus);

    return updatedUser;
  } catch (error) {
    console.error("Error updating user", error);
    throw error;
  }
}

async function changePassword(uid, data) {
  try {
    const fetchedUser = await accountsDao.getUserById(uid);

    // Change Password - each user (not admin)
    if (data.newPassword) {
      if (data.editor !== "admin") {
        const validPassword = await bcrypt.compare(
          data.password,
          fetchedUser.password,
        );
        if (!validPassword) {
          const error = new Error("Invalid current password");
          error.statusCode = 401;
          throw error;
        }
      }

      data.password = await bcrypt.hash(data.newPassword, 10);
    }

    const updatedUser = await accountsDao.changePassword(uid, data);

    return updatedUser;
  } catch (error) {
    console.error("Error user password", error);
    throw error;
  }
}

async function getAllAccounts(search, status) {
  try {
    const fetchedAccounts = await accountsDao.getAllAccounts(search, status);

    return fetchedAccounts;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

async function getUserById(uid) {
  try {
    const fetchedUser = await accountsDao.getUserById(uid);

    return fetchedUser;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

async function getAllPositions() {
  try {
    const fetchedPositions = await accountsDao.getAllPositions();

    return fetchedPositions;
  } catch (error) {
    console.error("Error!", error);
    throw new Error("Error in Process");
  }
}

export default {
  registerUser,
  updateUser,
  updateUserStatus,
  changePassword,
  getAllAccounts,
  getUserById,
  getAllPositions,
};
