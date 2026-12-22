import { z } from 'zod';

export const MENU_CATEGORIES = [
  'main',
  'noodle',
  'appetizer',
  'drink',
  'dessert',
] as const;

export type MenuCategory = (typeof MENU_CATEGORIES)[number];

const menuCategoryTuple = MENU_CATEGORIES as unknown as [
  MenuCategory,
  ...MenuCategory[],
];

const nameSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'name is required'
        : 'name must be a string',
  })
  .trim()
  .min(1, 'name must be at least 1 character')
  .max(120, 'name must be at most 120 characters');

const skuSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'sku is required'
        : 'sku must be a string',
  })
  .trim()
  .min(1, 'sku must be at least 1 character')
  .max(20, 'sku must be at most 20 characters');

const shopSchema = z
  .string({
    error: (issue) =>
      issue.input === undefined
        ? 'shop is required'
        : 'shop must be a string',
  })
  .trim()
  .min(1, 'shop must be at least 1 character')
  .max(60, 'shop must be at most 60 characters');

const categorySchema = z.enum(menuCategoryTuple, {
  error: `category must be one of: ${MENU_CATEGORIES.join(', ')}`,
});

const priceSchema = z.coerce
  .number({
    error: (issue) =>
      issue.input === undefined
        ? 'price is required'
        : 'price must be a number',
  })
  .finite('price must be a valid number')
  .min(0, 'price must be at least 0');

const spicyLevelSchema = z.coerce
  .number({
    error: (issue) =>
      issue.input === undefined
        ? 'spicyLevel is required'
        : 'spicyLevel must be a number',
  })
  .int('spicyLevel must be an integer')
  .min(0, 'spicyLevel must be at least 0')
  .max(5, 'spicyLevel must be at most 5');

// ป้องกัน Mass Assignment: ห้ามกำหนดหรือแก้ไข id ผ่าน Body
const forbiddenIdSchema = z
  .object({
    id: z.never({
      error: 'id cannot be set or modified via request body',
    }),
  })
  .partial();

const isNonSpicyCategory = (category: MenuCategory | undefined) =>
  category === 'drink' || category === 'dessert';

export const createMenuSchema = z
  .object({
    name: nameSchema,
    sku: skuSchema,
    shop: shopSchema.optional(),
    category: categorySchema,
    price: priceSchema,
    spicyLevel: spicyLevelSchema,
  })
  .merge(forbiddenIdSchema)
  .strict()
  .refine(
    (data) => !(isNonSpicyCategory(data.category) && data.spicyLevel !== 0),
    {
      path: ['spicyLevel'],
      message: 'spicyLevel must be 0 when category is drink or dessert',
    },
  );

export const updateMenuSchema = z
  .object({
    name: nameSchema.optional(),
    sku: skuSchema.optional(),
    shop: shopSchema.optional(),
    category: categorySchema.optional(),
    price: priceSchema.optional(),
    spicyLevel: spicyLevelSchema.optional(),
  })
  .merge(forbiddenIdSchema)
  .strict()
  .refine((data) => Object.keys(data).length > 0, {
    message: 'Request body must not be empty',
  })
  .refine(
    (data) =>
      !(
        isNonSpicyCategory(data.category) &&
        data.spicyLevel !== undefined &&
        data.spicyLevel !== 0
      ),
    {
      path: ['spicyLevel'],
      message: 'spicyLevel must be 0 when category is drink or dessert',
    },
  );

export const getMenusQuerySchema = z
  .object({
    category: categorySchema.optional(),
    maxPrice: z.coerce
      .number({ error: 'maxPrice must be a number' })
      .min(0, 'maxPrice must be at least 0')
      .optional(),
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

export type CreateMenuInput = z.infer<typeof createMenuSchema>;
export type UpdateMenuInput = z.infer<typeof updateMenuSchema>;
export type GetMenusQuery = z.infer<typeof getMenusQuerySchema>;
