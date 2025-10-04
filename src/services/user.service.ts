import { User } from "../generated/prisma";
import prisma from "../prisma/client";
import bcrypt from "bcrypt";

const SALT_ROUNDS = 10;

type UserPayload = {
  username: string;
  email: string;
  password: string;
};

export const createUser = async ({
  username,
  email,
  password,
}: UserPayload) => {
  const hashedPassword = await hashPassword(password);
  return await prisma.user.create({
    data: { username, email, password: hashedPassword },
  });
};

export const getUserByEmail = async (email: string): Promise<User | null> => {
  return await prisma.user.findUnique({
    where: { email },
  });
};

export const getUserById = async (id: string): Promise<User | null> => {
  return await prisma.user.findUnique({
    where: { id },
  });
};

export const getAllUsers = async () => {
  return await prisma.user.findMany();
};

export const validatePassword = async (
  password: string,
  hashedPassword: string
) => {
  return await bcrypt.compare(password, hashedPassword);
};

export const hashPassword = async (password: string) => {
  return await bcrypt.hash(password, SALT_ROUNDS);
};

/**
 *
 * @param userId
 * @param newPassword
 * This function updates the user's password and increments the tokenVersion
 */
export const updateUserPassword = async (
  userId: string,
  newPassword: string
) => {
  const hashedPassword = await hashPassword(newPassword);
  return await prisma.user.update({
    where: { id: userId },
    data: { password: hashedPassword, tokenVersion: { increment: 1 } },
  });
};

export const incrementTokenVersion = async (userId: string) => {
  return await prisma.user.update({
    where: { id: userId },
    data: { tokenVersion: { increment: 1 } },
  });
};
