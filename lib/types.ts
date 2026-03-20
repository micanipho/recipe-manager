```typescript
import { type User as NextAuthUser } from 'next-auth';

export type Ingredient = {
  id?: string; // Optional for new ingredients
  name: string;
  quantity: string;
  unit: string;
  notes: string;
  order: number;
};

export type Recipe = {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  instructions: string;
  prepTime: number | null;
  cookTime: number | null;
  servings: string | null;
  imageUrl: string | null;
  createdAt: string;
  updatedAt: string;
  ingredients: Ingredient[];
  user?: {
    name: string | null;
    email: string | null;
  };
};

export type User = NextAuthUser & {
  id: string; // Ensure id is always present
};

// Extend the NextAuth session to include custom user properties
declare module 'next-auth' {
  interface Session {
    user: User;
  }
}
```