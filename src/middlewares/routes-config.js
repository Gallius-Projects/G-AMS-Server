import express from "express";

import authRouter from "../app/auth/auth-controller.js";
import accountsRouter from "../app/accounts/accounts-controller.js";
import librariesRouter from "../app/libraries/libraries-controller.js";
import assetsRouter from "../app/inventory-assets/assets-controller.js";

import errorHandler from "./errorHandler.js";

const Routes = (app) => {
  const router = express.Router();
  router.use("/api/auth", authRouter);
  router.use("/api/accounts", accountsRouter);
  router.use("/api/libraries", librariesRouter);
  router.use("/api/assets", assetsRouter);

  // Mount all app routes at /
  app.use("/", router);

  // Handle 404 for unhandled routes
  app.use((req, res, next) => {
    console.warn(`Route not found: ${req.method} ${req.originalUrl}`);
    res.status(404).json({ message: "Route not found" });
  });

  app.use(errorHandler);
};

export default Routes;
