'use client';

import { signIn } from 'next-auth/react';
import Link from 'next/link';

export default function LoginPage() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100 dark:bg-gray-900">
      <div className="bg-white dark:bg-gray-800 p-8 rounded-lg shadow-lg w-full max-w-md">
        <h1 className="text-2xl font-bold mb-6">Sign In</h1>
        <button
          onClick={() => signIn('google', { callbackUrl: '/dashboard' })}
          className="w-full bg-primary text-white py-2 rounded-lg hover:bg-primary-dark"
        >
          Sign In with Google
        </button>
        <div className="mt-4 text-center">
          <Link href="/" className="text-primary hover:text-primary-dark">
            Go back to Home
          </Link>
        </div>
      </div>
    </div>
  );
}
