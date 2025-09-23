import express from "express";

const commentRouter = express.Router();
import {
  createComment,
  getAllComments,
} from "../controllers/comment.controller";

commentRouter.post("/", createComment);
commentRouter.get("/", getAllComments);

export default commentRouter;
