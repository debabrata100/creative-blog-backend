import express from "express";

const postRouter = express.Router();
import prisma from "../prisma/client";

postRouter.post("/posts", async (req, res) => {
  const { title, content, authorId } = req.body;
  const post = await prisma.post.create({
    data: { title, content, authorId },
  });
  res.status(201).json(post);
});
postRouter.get("/posts", async (req, res) => {
  const posts = await prisma.post.findMany({
    include: { author: true, comments: true },
  });
  res.status(200).json(posts);
});

export default postRouter;
