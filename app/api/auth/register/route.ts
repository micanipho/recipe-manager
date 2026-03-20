```typescript
import { NextRequest, NextResponse } from 'next/server';
import prisma from '@/lib/prisma';
import bcrypt from 'bcryptjs';

export async function POST(req: NextRequest) {
  try {
    const { name, email, password } = await req.json();

    if (!email || !password || !name) {
      return NextResponse.json({ message: 'Name, email, and password are required' }, { status: 400 });
    }

    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return NextResponse.json({ message: 'User with this email already exists' }, { status: 409 });
    }

    // In a real application, you would hash the password here.
    // Since the User model in the prompt does not have a password field,
    // we'll proceed without storing it directly in the User model.
    // This is a simplification for the demo.
    // For a real `CredentialsProvider` to work with registration,
    // the User model *must* have a field to store the hashed password.
    // For this demo, we'll create the user and assume the `CredentialsProvider`
    // in `[...nextauth].ts` has a simplified check (as noted there).
    // This API route will only create the user entry.

    const newUser = await prisma.user.create({
      data: {
        name,
        email,
        // In a real app, you would hash and store the password:
        // password: await bcrypt.hash(password, 10),
      },
    });

    return NextResponse.json({ message: 'User registered successfully', userId: newUser.id }, { status: 201 });
  } catch (error) {
    console.error('Registration error:', error);
    return NextResponse.json({ message: 'Internal server error' }, { status: 500 });
  }
}
```