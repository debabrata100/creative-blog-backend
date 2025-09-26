import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { ApiError } from "./errorHandler";
import * as authService from "../services/auth.service";
import { logger } from "../utils/logger";

const authMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  const authHeader = req.headers.authorization || "";
  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return next(new ApiError(401, "Authorization header missing or malformed"));
  }

  const token = authHeader.split(" ")[1];

  const decoded = authService.verifyToken(token);

  if (!decoded) {
    logger.error("Invalid or expired token");
    throw new ApiError(401, "Invalid or expired token");
  }
  logger.info("Token verified", { userId: (decoded as any).email });
  (req as any).user = decoded; // Attach user info to request object
  next();
};
export default authMiddleware;
