import { Request, Response, NextFunction } from "express";
import { ApiError } from "./errorHandler";
import * as authService from "../services/auth.service";
import { logger } from "../utils/logger";
import { getUserByEmail } from "../services/user.service";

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
  const payload = authService.verifyToken(token);

  if (!payload) {
    logger.error("Invalid or expired token");
    throw new ApiError(401, "Invalid or expired token");
  }
  const user = await getUserByEmail(payload.email);
  if (!user || user.tokenVersion !== payload.tokenVersion) {
    logger.error("Token version mismatch or user not found");
    throw new ApiError(401, "Invalid token");
  }

  logger.info("Token verified", { email: payload.email });
  (req as any).user = payload; // Attach user info to request object
  next();
};
export default authMiddleware;
