import express from "express";

const AuthRouter = express.Router();

import {
  login,
  logout,
  requestPasswordReset,
  resetPassword,
  signup,
} from "../controllers/auth.controller";
import authMiddleware from "../middlewares/authMiddleware";

AuthRouter.post("/signup", signup);
AuthRouter.post("/login", login);
AuthRouter.post("/logout", authMiddleware, logout);
AuthRouter.post("/request-password-reset", requestPasswordReset);
AuthRouter.post("/reset-password", resetPassword);

export default AuthRouter;
