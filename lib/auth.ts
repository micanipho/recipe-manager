```typescript
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/pages/api/auth/[...nextauth]"; // Adjust path if needed

/**
 * Helper to get the NextAuth session on the server side.
 * Use this in API routes or Server Components.
 */
export async function getAuthSession() {
  const session = await getServerSession(authOptions);
  return session;
}
```