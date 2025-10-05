import { Request, Response, NextFunction } from "express";
import { rateLimitConfig } from "../config/rateLimit.config";
import { logger } from "../utils/logger";
import {
  createRateLimit,
  deleteRateLimitById,
  getRateLimitRecord,
  incrementRateLimitCount,
} from "../services/rateLimitService";

export const rateLimitMiddleware = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const userId = (req as any).user?.id || null;
    const ip =
      req.ip || req.headers["x-forwarded-for"]?.toString() || "Unknown IP";
    const route = req.path;
    const windowStart = new Date(Date.now() - rateLimitConfig.windowMs);

    const existingRecord = await getRateLimitRecord(
      userId,
      ip as string,
      route,
      windowStart
    );
    if (existingRecord) {
      if (existingRecord.count >= rateLimitConfig.maxRequests) {
        return res.status(429).json({
          success: false,
          message: "Too many requests. Please try again later.",
        });
      }
      await incrementRateLimitCount(existingRecord.id);
    } else {
      await deleteRateLimitById({ ip, userId, route });
      await createRateLimit({ userId, ip, route, count: 1 });
    }
    next();
  } catch (error) {
    logger.error("Rate limit middleware error", { error });
    next(error);
  }
};
