import prisma from "../prisma/client";

type CommentPayload = {
  content: string;
  authorId: string;
  postId: string;
};

export const createComment = async ({
  content,
  authorId,
  postId,
}: CommentPayload) => {
  return await prisma.comment.create({
    data: { content, authorId, postId },
  });
};

export const getAllComments = async () => {
  return await prisma.comment.findMany();
};
