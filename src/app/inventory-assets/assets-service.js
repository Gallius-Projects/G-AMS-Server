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

async function logout(refreshToken) {
  try {
    if (!refreshToken) {
      return res.sendStatus(204);
    }

    const users = await assetsDao.getAllUsers();
    const foundUser = users.find((user) => user.refreshToken === refreshToken);

    return foundUser;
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
  logout,
  refresh,
  revokeRefreshToken,
};
