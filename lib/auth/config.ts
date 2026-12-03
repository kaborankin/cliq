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
    async signIn({ user, profile }) {
      return Boolean(process.env.ADMIN_EMAIL && user.email === process.env.ADMIN_EMAIL &&
        profile && "email_verified" in profile && profile.email_verified === true);
    },
    async session({ session }) {
      return session;
    },
    async redirect({ url, baseUrl }) {
      try {
        const destination = new URL(url, baseUrl);
        if (destination.origin === new URL(baseUrl).origin) return destination.href;
      } catch {
        // Invalid callback URLs return to the application.
      }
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
    const authorized = await isAdminSession();
    if (!authorized) {
      return NextResponse.json(
        { error: 'Unauthorized', status: 'error' },
        { status: 401 }
      );
    }
    return handler(req, ...args);
  };
};
export async function isAdminSession() {
  const adminEmail = process.env.ADMIN_EMAIL;
  if (!adminEmail) return false;
  const session = await getServerSession(authOptions);
  return session?.user?.email === adminEmail;
}
