import prisma from "../prisma/client";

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
  return await prisma.user.create({
    data: { username, email, password },
  });
};

export const getAllUsers = async () => {
  return await prisma.user.findMany();
};
