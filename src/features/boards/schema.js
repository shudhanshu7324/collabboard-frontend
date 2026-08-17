import { z } from 'zod';

export const createBoardSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});

export const createListSchema = z.object({
  name: z.string().min(1, 'Name is required'),
});
