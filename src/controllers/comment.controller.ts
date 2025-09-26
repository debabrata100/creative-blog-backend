import { Request, Response, NextFunction } from "express";

import * as commentService from "../services/comment.service";
import { logger } from "../utils/logger";
import { ApiError } from "../middlewares/errorHandler";

export const createComment = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { content, postId } = req.body;
    if (!content || !postId) {
      throw new ApiError(400, "All fields (content, postId) are required");
    }
    const comment = await commentService.createComment({
      content,
      authorId: (req as any).user?.id,
      postId,
    });
    logger.info("Comment created successfully", { id: comment.id });
    res.status(201).json(comment);
  } catch (error) {
    logger.error("Error adding comment", { error });
    next(error);
  }
};

export const getAllComments = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const comments = await commentService.getAllComments();
    res.status(200).json(comments);
  } catch (error) {
    logger.error("Error fetching comments", { error });
    next(error);
  }
};
