```typescript
import { PrismaClient } from '@prisma/client'

// PrismaClient is instantiated once and reused across the application
// This prevents multiple connections to the database in development,
// which can cause issues like "too many connections".

let prisma: PrismaClient

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient()
} else {
  // In development, use a global variable to reuse the PrismaClient
  // across hot reloads.
  if (!global.prisma) {
    global.prisma = new PrismaClient()
  }
  prisma = global.prisma
}

export default prisma
```