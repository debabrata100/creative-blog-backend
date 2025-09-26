import { Request, Response, NextFunction } from "express";

import * as authService from "../services/auth.service";
import * as userService from "../services/user.service";
import { logger } from "../utils/logger";
import { ApiError } from "../middlewares/errorHandler";

export const signup = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      throw new ApiError(
        400,
        "All fields (username, email, password) are required"
      );
    }
    const isExistingUser = await userService.getUserByEmail(email);
    if (isExistingUser) {
      throw new ApiError(409, "User with this email already exists");
    }
    const user = await userService.createUser({ username, email, password });
    const token = authService.generateToken(user);
    logger.info("User signed up successfully", { id: user.id, email });
    res.status(201).json({ success: true, data: { username, email }, token });
  } catch (error) {
    logger.error("Error during signup", { error });
    next(error);
  }
};

export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      throw new ApiError(400, "Email and password are required");
    }
    const user = await userService.getUserByEmail(email);
    if (!user) {
      throw new ApiError(401, "Invalid email or password");
    }
    const isPasswordValid = await userService.validatePassword(
      password,
      user.password
    );
    if (!isPasswordValid) {
      throw new ApiError(401, "Invalid email or password");
    }
    const token = authService.generateToken(user);
    logger.info("User logged in successfully", { id: user.id, email });
    res
      .status(200)
      .json({
        success: true,
        data: { username: user.username, email: user.email },
        token,
      });
  } catch (error) {
    logger.error("Error during login", { error });
    next(error);
  }
};
