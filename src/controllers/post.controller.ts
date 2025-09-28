import { Request, Response, NextFunction } from "express";

import * as postService from "../services/post.service";
import { logger } from "../utils/logger";
import { ApiError } from "../middlewares/errorHandler";

export const createPost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { title, content } = req.body;
    if (!title || !content) {
      throw new ApiError(
        400,
        "All fields (title, content, authorId) are required"
      );
    }
    const post = await postService.createPost({
      title,
      content,
      authorId: (req as any).user?.id,
      imageUrl: req.file ? `/uploads/${req.file.filename}` : "",
    });
    logger.info("Post created successfully", { id: post.id, title });
    res.status(201).json(post);
  } catch (error) {
    logger.error("Error creating post", { error });
    next(error);
  }
};

export const getPosts = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const posts = await postService.getAllPosts();
    res.status(200).json(posts);
  } catch (error) {
    logger.error("Error fetching posts", { error });
    next(error);
  }
};
