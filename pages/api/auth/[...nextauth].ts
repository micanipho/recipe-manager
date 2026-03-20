```typescript
import NextAuth, { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@next-auth/prisma-adapter";
import prisma from "@/lib/prisma";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma),
  providers: [
    // Add providers here, e.g., GoogleProvider, GitHubProvider
    // For a basic email/password, you might add a CredentialsProvider
    // but the provided schema with Account/Session/VerificationToken is
    // typical for OAuth or Email/Magic Link providers.
    // Example (uncomment and configure if needed):
    // GitHubProvider({
    //   clientId: process.env.GITHUB_ID!,
    //   clientSecret: process.env.GITHUB_SECRET!,
    // }),
    // EmailProvider({
    //   server: process.env.EMAIL_SERVER,
    //   from: process.env.EMAIL_FROM,
    // }),
  ],
  session: {
    strategy: "jwt", // Use JWT for session management
  },
  callbacks: {
    async session({ session, token, user }) {
      // Add user ID to the session object
      if (session?.user && token?.sub) {
        session.user.id = token.sub; // token.sub is the user ID when using JWT strategy
      }
      return session;
    },
    async jwt({ token, user }) {
      // The user object is only passed on initial sign in
      if (user) {
        token.sub = user.id; // Store user ID in token.sub
      }
      return token;
    },
  },
  pages: {
    signIn: "/login", // Custom sign-in page
    // signOut: '/auth/signout',
    // error: '/auth/error', // Error code passed in query string as ?error=
    // verifyRequest: '/auth/verify-request', // (Used for check email page)
    // newUser: '/auth/new-user', // New users will be directed here on first sign in (leave this out if you want to redirect to the default NextAuth new user page)
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
```