import { Request, Response, NextFunction } from "express";

import * as postService from "../services/post.service";

export const createPost = async (
  req: Request,
  res: Response,
  next: NextFunction
) => {
  try {
    const { title, content, authorId } = req.body;
    if (!title || !content || !authorId) {
      return res
        .status(400)
        .json({ error: "All fields (title, content, authorId) are required" });
    }
    const post = await postService.createPost({ title, content, authorId });
    res.status(201).json(post);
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
    next(error);
  }
};
