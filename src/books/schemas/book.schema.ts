import { z } from 'zod';

const forbiddenIdSchema = z
  .object({
    id: z.never({
      error: 'id cannot be set or modified via request body',
    }),
  })
  .partial();

const isbnFieldSchema = z
  .string({ error: 'isbn must be a string' })
  .trim()
  .min(1, 'isbn ต้องไม่เป็นข้อความว่าง')
  .max(17, 'isbn ต้องยาวไม่เกิน 17 อักขระ')
  .optional();

const stockFieldSchema = z.coerce
  .number({ error: 'stock must be a number' })
  .int('stock ต้องเป็นจำนวนเต็ม')
  .min(0, 'stock ต้องไม่ติดลบ')
  .max(2_147_483_647, 'stock เกินค่าสูงสุดของชนิด INT')
  .optional();

export const getBooksQuerySchema = z
  .object({
    category: z.string().trim().min(1, 'category must not be empty').optional(),
    page: z.coerce
      .number({ error: 'page must be a number' })
      .int('page must be an integer')
      .min(1, 'page must be at least 1')
      .default(1),
    limit: z.coerce
      .number({ error: 'limit must be a number' })
      .int('limit must be an integer')
      .min(1, 'limit must be at least 1')
      .max(50, 'limit must be at most 50')
      .default(10),
  })
  .strict();

export const bookIdSchema = z
  .object({
    id: z.coerce.number().int().min(1, 'id must be a positive integer'),
  })
  .strict();

export const searchBooksQuerySchema = z
  .object({
    q: z
      .string({ error: 'q is required' })
      .trim()
      .min(1, 'q must not be empty'),
  })
  .strict();

export const createBookSchema = z
  .object({
    title: z
      .string({
        error: (issue) =>
          issue.input === undefined ? 'title is required' : 'title must be a string',
      })
      .trim()
      .min(1, 'title must not be empty'),
    author: z
      .string({
        error: (issue) =>
          issue.input === undefined ? 'author is required' : 'author must be a string',
      })
      .trim()
      .min(1, 'author must not be empty'),
    category: z.string().trim().min(1, 'category must not be empty'),
    price: z.coerce
      .number({ error: 'price must be a number' })
      .min(0, 'price must be at least 0'),
    year: z.coerce
      .number({ error: 'year must be a number' })
      .int('year must be an integer'),
    isbn: isbnFieldSchema,
    stock: stockFieldSchema,
  })
  .merge(forbiddenIdSchema)
  .strict();

export const updateBookSchema = z
  .object({
    title: z.string().trim().min(1, 'title must not be empty').optional(),
    author: z.string().trim().min(1, 'author must not be empty').optional(),
    category: z.string().trim().min(1, 'category must not be empty').optional(),
    price: z.coerce
      .number({ error: 'price must be a number' })
      .min(0, 'price must be at least 0')
      .optional(),
    year: z.coerce
      .number({ error: 'year must be a number' })
      .int('year must be an integer')
      .optional(),
    isbn: isbnFieldSchema,
    stock: stockFieldSchema,
  })
  .merge(forbiddenIdSchema)
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Request body must not be empty',
  });

export type BookIdInput = z.infer<typeof bookIdSchema>;
export type GetBooksQuery = z.infer<typeof getBooksQuerySchema>;
export type SearchBooksQuery = z.infer<typeof searchBooksQuerySchema>;
export type CreateBookInput = z.infer<typeof createBookSchema>;
export type UpdateBookInput = z.infer<typeof updateBookSchema>;
