import prisma from "../prisma/client";

type PostPayload = {
  title: string;
  content: string;
  authorId: string;
  imageUrl: string;
};

export const createPost = async ({
  title,
  content,
  authorId,
  imageUrl,
}: PostPayload) => {
  return await prisma.post.create({
    data: { title, content, authorId, imageUrl },
  });
};

export const getAllPosts = async () => {
  return await prisma.post.findMany();
};
