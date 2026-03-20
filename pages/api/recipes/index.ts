```typescript
import type { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { z } from 'zod';

// Zod schema for creating a new recipe
const createRecipeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional(),
  instructions: z.string().min(1, 'Instructions are required'),
  prepTime: z.number().int().positive().optional(),
  cookTime: z.number().int().positive().optional(),
  servings: z.string().optional(),
  imageUrl: z.string().url('Must be a valid URL').optional().or(z.literal('')),
  ingredients: z.array(z.object({
    name: z.string().min(1, 'Ingredient name is required'),
    quantity: z.string().min(1, 'Quantity is required'),
    unit: z.string().optional(),
    notes: z.string().optional(),
    order: z.number().int().min(0, 'Order must be a non-negative integer'),
  })).min(1, 'At least one ingredient is required'),
});

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const session = await getAuthSession();

  if (req.method === 'GET') {
    try {
      const recipes = await prisma.recipe.findMany({
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
          ingredients: {
            orderBy: { order: 'asc' },
          },
        },
        orderBy: { createdAt: 'desc' },
      });
      return res.status(200).json(recipes);
    } catch (error) {
      console.error('Failed to fetch recipes:', error);
      return res.status(500).json({ message: 'Failed to fetch recipes' });
    }
  } else if (req.method === 'POST') {
    if (!session) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    try {
      const parsedBody = createRecipeSchema.parse(req.body);
      const { ingredients, ...recipeData } = parsedBody;

      const newRecipe = await prisma.recipe.create({
        data: {
          ...recipeData,
          userId: session.user.id,
          ingredients: {
            create: ingredients,
          },
        },
        include: {
          ingredients: true,
          user: {
            select: { id: true, name: true, email: true }
          }
        },
      });

      return res.status(201).json(newRecipe);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Validation error', errors: error.errors });
      }
      console.error('Failed to create recipe:', error);
      return res.status(500).json({ message: 'Failed to create recipe' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'POST']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
```