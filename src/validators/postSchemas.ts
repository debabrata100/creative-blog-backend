import { z } from "zod";

export const createPostSchema = z.object({
  body: z.object({
    title: z.string().min(5, "Title must be at least 5 characters long"),
    content: z.string().min(20, "Content must be at least 20 characters long"),
    imageName: z
      .file()
      .max(1_000_000)
      .mime(["image/png", "image/jpeg"])
      .optional(),
  }),
});

export const getPostsSchema = z.object({
  query: z.object({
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

export const updatePostSchema = z.object({
  body: z.object({
    title: z
      .string()
      .min(5, "Title must be at least 5 characters long")
      .optional(),
    content: z
      .string()
      .min(20, "Content must be at least 20 characters long")
      .optional(),
    imageName: z
      .file()
      .max(1_000_000)
      .mime(["image/png", "image/jpeg"])
      .optional(),
  }),
  params: z.object({
    postId: z.string().uuid("Invalid post ID"),
  }),
});

export const deletePostSchema = z.object({
  params: z.object({
    postId: z.string().min(1, "Invalid post ID"),
  }),
});

export const getPostByIdSchema = z.object({
  params: z.object({
    postId: z.string().min(1, "Invalid post ID"),
  }),
});
