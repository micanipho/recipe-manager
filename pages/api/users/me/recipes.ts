```typescript
import type { NextApiRequest, NextApiResponse } from 'next';
import prisma from '@/lib/prisma';
import { getAuthSession } from '@/lib/auth';

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method === 'GET') {
    // GET /api/users/me/recipes - List recipes created by the current user
    const session = await getAuthSession();

    if (!session?.user?.id) {
      return res.status(401).json({ message: 'Authentication required.' });
    }

    try {
      const userRecipes = await prisma.recipe.findMany({
        where: {
          userId: session.user.id,
        },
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
        orderBy: {
          createdAt: 'desc',
        },
      });
      return res.status(200).json(userRecipes);
    } catch (error) {
      console.error('Failed to fetch user recipes:', error);
      return res.status(500).json({ message: 'Failed to fetch user recipes.' });
    }
  } else {
    res.setHeader('Allow', ['GET']);
    return res.status(405).end(`Method ${req.method} Not Allowed`);
  }
}
```