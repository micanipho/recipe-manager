```typescript
import type { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';
import { recipeSchema } from '@/lib/validation/recipe';
import { z } from 'zod';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  const { id } = req.query;

  if (typeof id !== 'string') {
    return res.status(400).json({ message: 'Invalid recipe ID.' });
  }

  if (req.method === 'GET') {
    // GET /api/recipes/:id - View details of a specific recipe
    try {
      const recipe = await prisma.recipe.findUnique({
        where: { id },
        include: {
          ingredients: {
            orderBy: { order: 'asc' },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      if (!recipe) {
        return res.status(404).json({ message: 'Recipe not found.' });
      }

      return res.status(200).json(recipe);
    } catch (error) {
      console.error(`Failed to fetch recipe ${id}:`, error);
      return res.status(500).json({ message: 'Failed to fetch recipe details.' });
    }
  } else if (req.method === 'PUT') {
    // PUT /api/recipes/:id - Edit a specific recipe
    const session = await getAuthSession();

    if (!session?.user?.id) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    try {
      const existingRecipe = await prisma.recipe.findUnique({
        where: { id },
      });

      if (!existingRecipe) {
        return res.status(404).json({ message: 'Recipe not found.' });
      }

      if (existingRecipe.userId !== session.user.id) {
        return res.status(403).json({ message: 'You are not authorized to edit this recipe.' });
      }

      const validatedData = recipeSchema.parse(req.body);
      const { ingredients, ...recipeData } = validatedData;

      const updatedRecipe = await prisma.$transaction(async (tx) => {
        // Update recipe details
        const recipe = await tx.recipe.update({
          where: { id },
          data: recipeData,
        });

        // Delete existing ingredients for this recipe
        await tx.ingredient.deleteMany({
          where: { recipeId: id },
        });

        // Create new ingredients
        const createdIngredients = ingredients.map((ing) => ({
          ...ing,
          recipeId: recipe.id,
        }));

        await tx.ingredient.createMany({
          data: createdIngredients,
        });

        return recipe;
      });

      // Fetch the updated recipe with its ingredients to return a complete object
      const recipeWithIngredients = await prisma.recipe.findUnique({
        where: { id: updatedRecipe.id },
        include: {
          ingredients: {
            orderBy: { order: 'asc' },
          },
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },
      });

      return res.status(200).json(recipeWithIngredients);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: 'Invalid request data.', errors: error.errors });
      }
      console.error(`Failed to update recipe ${id}:`, error);
      return res.status(500).json({ message: 'Failed to update recipe.' });
    }
  } else if (req.method === 'DELETE') {
    // DELETE /api/recipes/:id - Delete a specific recipe
    const session = await getAuthSession();

    if (!session?.user?.id) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    try {
      const existingRecipe = await prisma.recipe.findUnique({
        where: { id },
      });

      if (!existingRecipe) {
        return res.status(404).json({ message: 'Recipe not found.' });
      }

      if (existingRecipe.userId !== session.user.id) {
        return res.status(403).json({ message: 'You are not authorized to delete this recipe.' });
      }

      await prisma.recipe.delete({
        where: { id },
      });

      return res.status(204).end(); // No Content
    } catch (error) {
      console.error(`Failed to delete recipe ${id}:`, error);
      return res.status(500).json({ message: 'Failed to delete recipe.' });
    }
  } else {
    res.setHeader('Allow', ['GET', 'PUT', 'DELETE']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
```