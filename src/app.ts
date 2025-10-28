import express from "express";
import cors from "cors";
import userRouter from "./routes/user.routes";
import postRouter from "./routes/post.routes";
import commentRouter from "./routes/comment.routes";
import { errorHandler } from "./middlewares/errorHandler";
import authRouter from "./routes/auth.route";
import path from "path";
import cookieParser from "cookie-parser";
import httpLogger from "./middlewares/httpLogger";
import { requestLogger } from "./middlewares/requestLogger";

const app = express();

app.use(cors());
app.use(express.json());
app.use(cookieParser());

// Serve uploads folder
app.use("/uploads", express.static(path.join(__dirname, "../uploads")));

// Logging Middleware
app.use(httpLogger);
app.use(requestLogger);

// Routes
app.use("/auth", authRouter);
app.use("/users", userRouter);
app.use("/posts", postRouter);
app.use("/comments", commentRouter);

// Error Handling Middleware
app.use(errorHandler);

export default app;
