import prisma from "../prisma/client";

type PostPayload = {
  title: string;
  content: string;
  authorId: string;
};

export const createPost = async ({ title, content, authorId }: PostPayload) => {
  return await prisma.post.create({
    data: { title, content, authorId },
  });
};

export const getAllPosts = async () => {
  return await prisma.post.findMany();
};
