import express from "express";

const commentRouter = express.Router();
import prisma from "../prisma/client";

commentRouter.post("/comments", async (req, res) => {
  const { content, authorId, postId } = req.body;
  const comment = await prisma.comment.create({
    data: { content, authorId, postId },
  });
  res.status(201).json(comment);
});
commentRouter.get("/comment", async (req, res) => {
  const comments = await prisma.comment.findMany({
    include: { author: true, post: true },
  });
  res.status(200).json(comments);
});

export default commentRouter;
