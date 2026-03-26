import type { NextAuthOptions } from "next-auth";
import { getServerSession } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { z } from "zod";

import type { UserRole } from "@/lib/domain";
import { demoUsers } from "@/lib/mock-data";

const credentialsSchema = z.object({
  email: z.email(),
  password: z.string().min(6),
});

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      role: UserRole;
      organizationId: string;
      organizationName: string;
    };
  }

  interface User {
    role: UserRole;
    organizationId: string;
    organizationName: string;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    role: UserRole;
    organizationId: string;
    organizationName: string;
  }
}

export const authOptions: NextAuthOptions = {
  pages: {
    signIn: "/signin",
  },
  session: {
    strategy: "jwt",
  },
  providers: [
    CredentialsProvider({
      name: "Demo Access",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(rawCredentials) {
        const result = credentialsSchema.safeParse(rawCredentials);

        if (!result.success) {
          return null;
        }

        const match = demoUsers.find(
          (user) =>
            user.email === result.data.email && user.password === result.data.password,
        );

        if (!match) {
          return null;
        }

        return {
          id: match.id,
          name: match.name,
          email: match.email,
          role: match.role,
          organizationId: match.organizationId,
          organizationName: match.organizationName,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.organizationId = user.organizationId;
        token.organizationName = user.organizationName;
      }

      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        session.user.id = token.sub ?? demoUsers[1].id;
        session.user.role = (token.role as UserRole) ?? demoUsers[1].role;
        session.user.organizationId =
          (token.organizationId as string) ?? demoUsers[1].organizationId;
        session.user.organizationName =
          (token.organizationName as string) ?? demoUsers[1].organizationName;
      }

      return session;
    },
  },
};

export async function getCurrentUser() {
  const session = await getServerSession(authOptions);

  return (
    session?.user ?? {
      id: demoUsers[1].id,
      name: demoUsers[1].name,
      email: demoUsers[1].email,
      role: demoUsers[1].role,
      organizationId: demoUsers[1].organizationId,
      organizationName: demoUsers[1].organizationName,
    }
  );
}
