import accountsDao from "./accounts-dao.js";
import bcrypt from "bcrypt";

import "dotenv/config";
import { hashPassword } from "../../../utils/auth.utils.js";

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

async function registerAccount(body) {
  try {
    const existingUser = await accountsDao.getUserByUsername(body.username);
    if (existingUser) {
      const error = new Error("Username already exists");
      error.statusCode = 409;
      throw error;
    }

    const encryptedPassword = await hashPassword(body?.password);

    const createdUser = await accountsDao.createAccount({
      ...body,
      password: encryptedPassword,
    });

    return createdUser;
  } catch (error) {
    throw error;
  }
}

async function updateAccount(uuid, data, user) {
  try {
    const payload = {
      ...data,
      password: data.password ? await hashPassword(data.password) : undefined,
    };

    return await accountsDao.updateAccount(uuid, payload, user);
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

async function getAccount(uid) {
  try {
    const fetchedAccount = await accountsDao.getAccount(uid);

    return fetchedAccount;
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
  registerAccount,
  updateAccount,
  updateUserStatus,
  changePassword,
  getAllAccounts,
  getAccount,
  getAllPositions,
};
