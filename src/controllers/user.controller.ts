import { Request, Response } from "express";

import * as userService from "../services/user.service";

export const createUser = async (req: Request, res: Response) => {
  const { username, email, password } = req.body;
  try {
    const user = await userService.createUser({ username, email, password });
    res.status(201).json(user);
  } catch (error) {
    res.status(500).json({ error: "User creation failed", details: error });
  }
};

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await userService.getAllUsers();
    res.status(200).json(users);
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch Users", details: error });
  }
};
