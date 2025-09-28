import express from "express";

const commentRouter = express.Router();
import {
  createComment,
  getAllComments,
} from "../controllers/comment.controller";
import authMiddleware from "../middlewares/authMiddleware";
import { validate } from "../middlewares/validate";
import { createCommentSchema } from "../validators/commentSchemas";

commentRouter.post(
  "/",
  authMiddleware,
  validate(createCommentSchema),
  createComment
);
commentRouter.get("/", authMiddleware, getAllComments);

export default commentRouter;
