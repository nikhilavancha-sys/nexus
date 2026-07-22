import { z } from 'zod';

export const CreateUserSchema = z.object({
  email: z.string().email(),
  username: z.string().min(3).max(50),
  password: z.string().min(8),
  fullName: z.string().min(2).max(100),
});

export const LoginUserSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
});

export const CreateProjectSchema = z.object({
  title: z.string().min(3).max(150),
  tagline: z.string().min(5).max(255),
  description: z.string().min(20),
  githubUrl: z.string().url().optional().or(z.literal('')),
  liveDemoUrl: z.string().url().optional().or(z.literal('')),
  isPublic: z.boolean().default(true),
});

export const SearchQuerySchema = z.object({
  query: z.string().min(1),
  domain: z.string().optional(),
  technology: z.string().optional(),
  difficulty: z.coerce.number().min(1).max(5).optional(),
  limit: z.coerce.number().min(1).max(50).default(10),
  page: z.coerce.number().min(1).default(1),
});

export type CreateUserDto = z.infer<typeof CreateUserSchema>;
export type LoginUserDto = z.infer<typeof LoginUserSchema>;
export type CreateProjectDto = z.infer<typeof CreateProjectSchema>;
export type SearchQueryDto = z.infer<typeof SearchQuerySchema>;
