import positionsDao from "./positions-dao.js";
import {
  generateAccessToken,
  hashRefreshToken,
} from "../../../utils/auth.utils.js";

import jwt from "jsonwebtoken";

import "dotenv/config";

// =====================================================

async function getAllPositions(search, departmentId) {
  try {
    const fetchedPositions = await positionsDao.getAllPositions(
      search,
      departmentId,
    );

    return fetchedPositions;
  } catch (error) {
    throw error;
  }
}

async function logout(refreshToken) {
  try {
    if (!refreshToken) {
      return res.sendStatus(204);
    }

    const users = await positionsDao.getAllUsers();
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

    const foundUser =
      await positionsDao.getUserByRefreshToken(hashedRefreshToken);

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

    const revoked = await positionsDao.revokeRefreshToken(hashedRefreshToken);

    return revoked;
  } catch (err) {
    console.error("Error with refresh", err);
    throw err;
  }
}

export default {
  getAllPositions,
  logout,
  refresh,
  revokeRefreshToken,
};
