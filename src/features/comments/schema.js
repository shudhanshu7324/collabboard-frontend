import { z } from 'zod';

export const createCommentSchema = z.object({
  body: z.string().min(1, 'Comment cannot be empty'),
});

export const createAttachmentSchema = z.object({
  url: z.string().min(1, 'URL is required'),
});
