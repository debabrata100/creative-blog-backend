import { Request, Response, NextFunction } from "express";
import { v4 as uuid } from "uuid";
import { logger } from "../utils/logger";

// Generate and attach a unique request ID
export function requestLogger(req: Request, res: Response, next: NextFunction) {
  const requestId = uuid();
  req.requestId = requestId;

  logger.info(`${req.method} ${req.originalUrl}`, { requestId });

  // Include request ID in the response headers (optional but useful)
  res.setHeader("X-Request-Id", requestId);

  next();
}
