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
      imageName: req.file ? `${req.file.filename}` : "",
    });
    logger.info("Post created successfully", { id: post.id, title });
    res.status(201).json(post);
  } catch (error) {
    logger.error("Error creating post", { error });
    next(error);
  }
};

export const updatePost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const postId = req.params.id;
    const { title, content } = req.body;
    if (!title || !content) {
      throw new ApiError(400, "All fields (title, content) are required");
    }
    const post = await postService.updatePost(postId, {
      title,
      content,
      imageName: req.file ? `${req.file.filename}` : undefined,
    });
    if (!post) {
      throw new ApiError(404, "Post not found");
    }
    logger.info("Post updated successfully", { id: post.id, title });
    res.status(200).json(post);
  } catch (error) {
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

export const getPost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const posts = await postService.getPostById(req.params.id);
    res.status(200).json(posts);
  } catch (error) {
    next(error);
  }
};
