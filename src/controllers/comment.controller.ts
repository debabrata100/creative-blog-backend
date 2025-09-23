import { Request, Response } from "express";

import * as commentService from "../services/comment.service";

export const createComment = async (req: Request, res: Response) => {
  const { content, authorId, postId } = req.body;
  try {
    const comment = await commentService.createComment({
      content,
      authorId,
      postId,
    });
    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ error: "Comment creation failed", details: error });
  }
};

export const getAllComments = async (req: Request, res: Response) => {
  try {
    const comments = await commentService.getAllComments();
    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch Comments", details: error });
  }
};
