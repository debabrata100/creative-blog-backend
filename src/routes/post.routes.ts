import express from "express";
const postRouter = express.Router();
import { createPost, getPosts } from "../controllers/post.controller";

postRouter.post("/", createPost);
postRouter.get("/", getPosts);

export default postRouter;
