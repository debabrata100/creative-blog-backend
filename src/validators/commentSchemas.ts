import { z } from "zod";

export const createCommentSchema = z.object({
  body: z.object({
    content: z.string().min(5, "Content must be at least 5 characters long"),
    postId: z.string().min(1, "Invalid post ID"),
  }),
});

export const getCommentsSchema = z.object({
  query: z.object({
    postId: z.string().min(1, "Invalid post ID").optional(),
    page: z
      .string()
      .regex(/^\d+$/, "Page must be a positive integer")
      .transform((val) => parseInt(val, 10))
      .optional(),
    limit: z
      .string()
      .regex(/^\d+$/, "Limit must be a positive integer")
      .transform((val) => parseInt(val, 10))
      .optional(),
  }),
});

export const updateCommentSchema = z.object({
  body: z.object({
    content: z.string().min(1, "Content cannot be empty").optional(),
  }),
  params: z.object({
    commentId: z.string().min(1, "Invalid comment ID"),
  }),
});

export const deleteCommentSchema = z.object({
  params: z.object({
    commentId: z.string().min(1, "Invalid comment ID"),
  }),
});

export const getCommentByIdSchema = z.object({
  params: z.object({
    commentId: z.string().min(1, "Invalid comment ID"),
  }),
});
