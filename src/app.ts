import express from "express";
import cors from "cors";
import userRouter from "./routes/user.routes";
import postRouter from "./routes/post.routes";
import commentRouter from "./routes/comment.routes";
import { errorHandler } from "./middlewares/errorHandler";
import { logger } from "./utils/logger";
import authRouter from "./routes/auth.route";
import authMiddleware from "./middlewares/authMiddleware";

const app = express();

app.use(cors());
app.use(express.json());

// Logging Middleware
app.use((req, res, next) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Routes
app.use("/auth", authRouter);
app.use("/users", userRouter);
app.use("/posts", authMiddleware, postRouter);
app.use("/comments", authMiddleware, commentRouter);

// Error Handling Middleware
app.use(errorHandler);

export default app;
