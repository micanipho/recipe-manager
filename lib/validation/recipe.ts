```typescript
import { z } from 'zod';

// Zod schema for a single ingredient
export const ingredientSchema = z.object({
  id: z.string().uuid().optional(), // Optional for new ingredients, required for existing ones during update
  name: z.string().min(1, 'Ingredient name is required'),
  quantity: z.string().min(1, 'Quantity is required'),
  unit: z.string().optional().nullable(),
  notes: z.string().optional().nullable(),
  order: z.number().int().min(0, 'Order must be a non-negative integer'),
});

// Zod schema for recipe creation and update
export const recipeSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().optional().nullable(),
  instructions: z.string().min(1, 'Instructions are required'),
  prepTime: z.number().int().min(0, 'Prep time must be a non-negative number').optional().nullable(),
  cookTime: z.number().int().min(0, 'Cook time must be a non-negative number').optional().nullable(),
  servings: z.string().optional().nullable(),
  imageUrl: z.string().url('Must be a valid URL').optional().nullable(),
  ingredients: z.array(ingredientSchema).min(1, 'At least one ingredient is required'),
});

export type IngredientPayload = z.infer<typeof ingredientSchema>;
export type RecipePayload = z.infer<typeof recipeSchema>;
```