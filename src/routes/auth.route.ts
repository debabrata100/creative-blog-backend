import express from "express";
import useragent from "express-useragent";

const AuthRouter = express.Router();

import {
  login,
  logout,
  logoutAllDevices,
  refreshToken,
  requestPasswordReset,
  resetPassword,
  signup,
} from "../controllers/auth.controller";
import authMiddleware from "../middlewares/authMiddleware";
import { rateLimitMiddleware } from "../middlewares/rateLimitMiddleware";

AuthRouter.post("/signup", useragent.express(), signup);
AuthRouter.post("/login", rateLimitMiddleware, useragent.express(), login);
AuthRouter.get("/logout", authMiddleware, logout);
AuthRouter.get("/logoutall", authMiddleware, logoutAllDevices);
AuthRouter.post("/request-password-reset", requestPasswordReset);
AuthRouter.post("/reset-password", resetPassword);
AuthRouter.get("/refresh-token", refreshToken);

export default AuthRouter;
