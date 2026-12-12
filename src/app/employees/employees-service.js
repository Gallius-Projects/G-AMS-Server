import authDao from "./employees-dao.js";
import {
  generateAccessToken,
  hashRefreshToken,
} from "../../../utils/auth.utils.js";

import "dotenv/config";

// =====================================================

async function getAllEmployees(
  search,
  departmentId,
  positionId,
  officeId,
  status,
) {
  try {
    const fetchedEmployees = await authDao.getAllEmployees(
      search,
      departmentId,
      positionId,
      officeId,
      status,
    );

    return fetchedEmployees;
  } catch (error) {
    throw error;
  }
}

async function logout(refreshToken) {
  try {
    if (!refreshToken) {
      return res.sendStatus(204);
    }

    const users = await authDao.getAllUsers();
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

    const foundUser = await authDao.getUserByRefreshToken(hashedRefreshToken);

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

    const revoked = await authDao.revokeRefreshToken(hashedRefreshToken);

    return revoked;
  } catch (err) {
    console.error("Error with refresh", err);
    throw err;
  }
}

export default {
  getAllEmployees,
  logout,
  refresh,
  revokeRefreshToken,
};
