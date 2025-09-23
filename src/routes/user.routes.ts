import express from "express";

const userRouter = express.Router();
import prisma from "../prisma/client";

userRouter.post("/users", async (req, res) => {
  const { username, email, password } = req.body;
  try {
    const user = await prisma.user.create({
      data: { username, email, password },
    });
    res.status(201).json(user);
  } catch (error) {
    res.status(400).json({ error: "User creation failed", details: error });
  }
});

userRouter.get("/users", async (req, res) => {
  const users = await prisma.user.findMany();
  res.status(200).json(users);
});

export default userRouter;
