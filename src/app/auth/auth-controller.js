import express from "express";
const authRouter = express.Router();
import authService from "./auth-service.js";
import sendEmail from "../../middlewares/emailSender.js";
import { getAuthUser } from "../../../utils/auth.utils.js";

authRouter.post("/login", async (req, res, next) => {
  try {
    const body = req.body;

    // Validate input
    if (!body.username || !body.password) {
      throw new Error("username and password are required");
    }

    // Validate user credentials
    const user = await authService.authenticateUser(
      body.username,
      body.password,
    );

    if (!user || user.status === 0) {
      const error = new Error("Invalid username or password");
      error.statusCode = 401;
      throw error;
    }

    const { accessToken, refreshToken, passwordHash, uuid, ...userData } = user;

    delete userData.passwordHash;

    res
      .status(200)
      .cookie("refreshToken", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        // Set sameSite to "None" and secure to "true" if deployed with SSL Cert.
        // Otherwise, set it to "Strict" and comment out secure
        sameSite: "Strict",
        path: "/api/auth",
        // secure: true,
        // maxAge: 3600 * 1000, // 1hr
        maxAge: 8 * 60 * 60 * 1000, // 8 hrs
        // maxAge: 60 * 1000, // 1min
      })
      .send({
        valid: true,
        message: "Login successful",
        accessToken,
        userData,
      });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/logout", async (req, res, next) => {
  try {
    const refreshToken = req.cookies.refreshToken;

    console.log(refreshToken);

    if (refreshToken) {
      await authService.revokeRefreshToken(refreshToken);
    }

    res
      .clearCookie("refreshToken", {
        httpOnly: true,
        sameSite: "strict",
        secure: process.env.NODE_ENV === "production",
        path: "/api/auth",
      })
      .status(200)
      .json({
        success: true,
        message: "Logged out successfully.",
      });
  } catch (error) {
    next(error);
  }
});

authRouter.get("/authCheck", async (req, res, next) => {
  try {
    const user = getAuthUser(req);

    console.log(user);

    // if (!user) {
    //   return res.status(401).json({
    //     auth: false,
    //     message: "Invalid or expired authentication token.",
    //   });
    // }

    res.status(200).json({
      auth: true,
      message: "User is authenticated.",
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

authRouter.post("/refresh", async (req, res, next) => {
  try {
    const { refreshToken } = req.cookies;

    const newAccessToken = await authService.refresh(refreshToken);

    res.json(newAccessToken);
  } catch (error) {
    next(error);
  }
});

export default authRouter;
