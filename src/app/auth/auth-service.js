import authDao from "./auth-dao.js";
import {
  comparePassword,
  generateAccessToken,
  generateRefreshToken,
  hashRefreshToken,
} from "../../../utils/auth.utils.js";

import jwt from "jsonwebtoken";

import "dotenv/config";

// =====================================================

async function authenticateUser(username, password) {
  try {
    const user = await authDao.getUserByUsername(username);

    if (!user) {
      const error = new Error("Username or Password is incorrect"); // Username not found
      error.statusCode = 401;
      throw error;
    }

    // const decryptedPassword = decrypt(user.password, keyHex);

    // console.log({ password, decryptedPassword });

    // const validPassword = password === decryptedPassword;
    // const validPassword = password === user.password;
    const validPassword = await comparePassword(password, user.passwordHash);

    if (!validPassword) {
      const error = new Error("Username or Password is incorrect"); // Invalid password
      error.statusCode = 401;
      throw error;
    }

    const accessToken = generateAccessToken({
      uuid: user.uuid,
      username: user.username,
      role: user.role,
    });
    const refreshToken = generateRefreshToken();
    const hashedRefreshToken = hashRefreshToken(refreshToken);

    await authDao.saveRefreshToken(user.uuid, hashedRefreshToken);

    return { ...user, accessToken, refreshToken };

    // return user;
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
      uuid: foundUser.uuid,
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
  authenticateUser,
  logout,
  refresh,
  revokeRefreshToken,
};
