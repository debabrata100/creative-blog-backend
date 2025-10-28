import { Request, Response, NextFunction } from "express";
import { logger } from "../utils/logger";

export class ApiError extends Error {
  statusCode: number;
  constructor(statusCode: number, message: string) {
    super(message);
    this.statusCode = statusCode;
  }
}

// Middleware to handle errors
export const errorHandler = (
  err: Error | ApiError,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  if (err instanceof ApiError) {
    return res.status(err.statusCode).json({ error: err.message });
  }
  logger.error(
    `Unhandled Error in ${req.method} ${req.originalUrl} - ${err.message}`,
    {
      stack: err.stack,
      requestId: req.requestId,
    }
  );
  return res.status(500).json({
    status: false,
    message: "Internal Server Error",
  });
};
