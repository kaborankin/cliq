import { NextAuthOptions } from "next-auth";
import GoogleProvider from "next-auth/providers/google";
import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';

export const authOptions: NextAuthOptions = {
  secret: process.env.NEXTAUTH_SECRET,
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_ID || '',
      clientSecret: process.env.GOOGLE_SECRET || '',
    }),
  ],
  callbacks: {
    async signIn({ user }) {
      const allowedEmails = [process.env.ADMIN_EMAIL];
      return allowedEmails.includes(user.email || '');
    },
    async session({ session }) {
      return session;
    },
    async redirect({ url, baseUrl }) {
      if (url.startsWith(baseUrl)) return url;
      if (url.startsWith('/')) return new URL(url, baseUrl).toString();
      return baseUrl;
    }
  },
  pages: {
    signIn: '/auth/signin',
    error: '/auth/error',
  },
};

type AuthHandler = (req: NextRequest, ...args: unknown[]) => Promise<NextResponse>;

export const withAuth = (handler: AuthHandler) => {
  return async (req: NextRequest, ...args: unknown[]) => {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json(
        { error: 'Unauthorized', status: 'error' },
        { status: 401 }
      );
    }
    return handler(req, ...args);
  };
};