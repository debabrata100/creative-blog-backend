import { Request, Response, NextFunction } from "express";

import * as userService from "../services/user.service";
import { ApiError } from "../middlewares/errorHandler";
import { logger } from "../utils/logger";

export const createUser = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password)
      throw new ApiError(
        400,
        "All fields(username, email and password) are required"
      );
    const user = await userService.createUser({ username, email, password });
    logger.info("User created successfully", { id: user.id, email });
    res.status(201).json(user);
  } catch (error) {
    logger.error("Error creating user", { error });
    next(error);
  }
};

export const getUsers = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    logger.error("Error fetching users", { error });
    next(error);
  }
};
