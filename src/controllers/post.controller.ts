import { Request, Response } from "express";

import * as postService from "../services/post.service";

export const createPost = async (req: Request, res: Response) => {
  const { title, content, authorId } = req.body;
  try {
    const post = await postService.createPost({ title, content, authorId });
    res.status(201).json(post);
  } catch (error) {
    res.status(500).json({ error: "Post creation failed", details: error });
  }
};

export const getPosts = async (req: Request, res: Response) => {
  try {
    const posts = await postService.getAllPosts();
    res.status(200).json(posts);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch Posts", details: error });
  }
};
