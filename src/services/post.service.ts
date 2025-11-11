import prisma from "../prisma/client";
import { logger } from "../utils/logger";

type PostPayload = {
  title: string;
  content: string;
  authorId: string;
  imageName: string;
};

export const createPost = async ({
  title,
  content,
  authorId,
  imageName,
}: PostPayload) => {
  return await prisma.post.create({
    data: { title, content, authorId, imageName },
  });
};

export const updatePost = async (
  postId: string,
  data: Partial<PostPayload>
) => {
  logger.info("Updating post", { postId, data });
  return await prisma.post.update({
    where: { id: postId },
    data,
  });
};

export const getAllPosts = async () => {
  // get me all posts in decresing order of creation date
  return await prisma.post.findMany({
    orderBy: { createdAt: "desc" },
    include: { author: { select: { id: true, username: true } } },
  });
};

export const getPostById = async (postId: string) => {
  return await prisma.post.findUnique({
    where: { id: postId },
    include: { author: { select: { id: true, username: true } } },
  });
};
