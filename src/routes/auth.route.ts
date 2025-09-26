import express from "express";

const AuthRouter = express.Router();

import { login, signup } from "../controllers/auth.controller";

AuthRouter.post("/signup", signup);
AuthRouter.post("/login", login);

export default AuthRouter;
