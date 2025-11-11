import express from "express";
const postRouter = express.Router();
import {
  createPost,
  getPost,
  getPosts,
  updatePost,
} from "../controllers/post.controller";
import upload from "../middlewares/upload";
import { validate } from "../middlewares/validate";
import { createPostSchema } from "../validators/postSchemas";
import authMiddleware from "../middlewares/authMiddleware";

postRouter.post(
  "/",
  authMiddleware,
  upload.single("image"), // accespt form-data with field 'image'
  validate(createPostSchema),
  createPost
);
postRouter.post(
  "/:id",
  authMiddleware,
  upload.single("image"), // accespt form-data with field 'image'
  validate(createPostSchema),
  updatePost
);

postRouter.get("/", getPosts);
postRouter.get("/:id", getPost);

export default postRouter;
