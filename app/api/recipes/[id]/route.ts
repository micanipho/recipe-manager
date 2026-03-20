```typescript
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route'; // Assuming authOptions are exported

// Get a single recipe by ID
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  try {
    const recipe = await prisma.recipe.findUnique({
      where: { id },
      include: {
        ingredients: {
          orderBy: { order: 'asc' },
        },
        user: {
          select: {
            name: true,
            email: true,
          },
        },
      },
    });

    if (!recipe) {
      return NextResponse.json({ message: 'Recipe not found' }, { status: 404 });
    }

    return NextResponse.json(recipe);
  } catch (error) {
    console.error(`Error fetching recipe ${id}:`, error);
    return NextResponse.json({ message: 'Failed to fetch recipe' }, { status: 500 });
  }
}

// Update a recipe by ID
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const session = await getServerSession(authOptions as any);

  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { title, description, instructions, prepTime, cookTime, servings, imageUrl, ingredients } = await req.json();

    if (!title || !instructions || !ingredients || ingredients.length === 0) {
      return NextResponse.json({ message: 'Title, instructions, and at least one ingredient are required' }, { status: 400 });
    }

    const existingRecipe = await prisma.recipe.findUnique({
      where: { id },
    });

    if (!existingRecipe) {
      return NextResponse.json({ message: 'Recipe not found' }, { status: 404 });
    }

    if (existingRecipe.userId !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden: You do not own this recipe' }, { status: 403 });
    }

    // Update ingredients: delete old ones, create new ones
    await prisma.ingredient.deleteMany({
      where: { recipeId: id },
    });

    const updatedRecipe = await prisma.recipe.update({
      where: { id },
      data: {
        title,
        description,
        instructions,
        prepTime: prepTime ? parseInt(prepTime) : null,
        cookTime: cookTime ? parseInt(cookTime) : null,
        servings,
        imageUrl,
        ingredients: {
          create: ingredients.map((ing: any, index: number) => ({
            name: ing.name,
            quantity: ing.quantity,
            unit: ing.unit,
            notes: ing.notes,
            order: index,
          })),
        },
      },
      include: {
        ingredients: true,
      },
    });

    return NextResponse.json(updatedRecipe);
  } catch (error) {
    console.error(`Error updating recipe ${id}:`, error);
    return NextResponse.json({ message: 'Failed to update recipe' }, { status: 500 });
  }
}

// Delete a recipe by ID
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
  const { id } = params;
  const session = await getServerSession(authOptions as any);

  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const existingRecipe = await prisma.recipe.findUnique({
      where: { id },
    });

    if (!existingRecipe) {
      return NextResponse.json({ message: 'Recipe not found' }, { status: 404 });
    }

    if (existingRecipe.userId !== session.user.id) {
      return NextResponse.json({ message: 'Forbidden: You do not own this recipe' }, { status: 403 });
    }

    await prisma.recipe.delete({
      where: { id },
    });

    return NextResponse.json({ message: 'Recipe deleted successfully' }, { status: 200 });
  } catch (error) {
    console.error(`Error deleting recipe ${id}:`, error);
    return NextResponse.json({ message: 'Failed to delete recipe' }, { status: 500 });
  }
}
```