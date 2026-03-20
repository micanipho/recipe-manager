```typescript
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/app/api/auth/[...nextauth]/route'; // Assuming authOptions are exported

// Get all recipes or create a new one
export async function GET(req: NextRequest) {
  try {
    const recipes = await prisma.recipe.findMany({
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
      orderBy: { createdAt: 'desc' },
    });
    return NextResponse.json(recipes);
  } catch (error) {
    console.error('Error fetching recipes:', error);
    return NextResponse.json({ message: 'Failed to fetch recipes' }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions as any); // Type assertion needed for getServerSession in App Router

  if (!session) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const { title, description, instructions, prepTime, cookTime, servings, imageUrl, ingredients } = await req.json();

    if (!title || !instructions || !ingredients || ingredients.length === 0) {
      return NextResponse.json({ message: 'Title, instructions, and at least one ingredient are required' }, { status: 400 });
    }

    const newRecipe = await prisma.recipe.create({
      data: {
        userId: session.user.id,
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

    return NextResponse.json(newRecipe, { status: 201 });
  } catch (error) {
    console.error('Error creating recipe:', error);
    return NextResponse.json({ message: 'Failed to create recipe' }, { status: 500 });
  }
}
```