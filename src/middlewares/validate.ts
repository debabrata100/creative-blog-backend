import { ZodError, ZodObject } from "zod";
import { Request, Response, NextFunction } from "express";
import { ApiError } from "./errorHandler";

export const validate = (schema: ZodObject) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      schema.parse({
        body: req.body,
        query: req.query,
        params: req.params,
      });
      next(); // validation passed
    } catch (err) {
      next(
        new ApiError(
          400,
          (err as ZodError).issues.map((e) => e.message).join(", ")
        )
      ); // validation failed
    }
  };
};
