import express from "express";

const AuthRouter = express.Router();

import {
  login,
  requestPasswordReset,
  resetPassword,
  signup,
} from "../controllers/auth.controller";

AuthRouter.post("/signup", signup);
AuthRouter.post("/login", login);
AuthRouter.post("/request-password-reset", requestPasswordReset);
AuthRouter.post("/reset-password", resetPassword);

export default AuthRouter;
