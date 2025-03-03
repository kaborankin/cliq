// SignInModal.tsx
"use client";

import React from 'react';
import { signIn, useSession } from 'next-auth/react';

// Updated component definition without props
const SignInModal: React.FC = () => {
    const { status } = useSession();
    const handleSignIn = async (providerId: string) => {
        signIn(providerId, { callbackUrl: window.location.pathname }); // Redirect back to the same product page
    };
    if (status === "loading") {
        return <div>Loading...</div>;
    }

    return (
        <div className="p-4">
            <div className="mb-4">Sign in to submit your review:</div>
            <button onClick={() => handleSignIn('google')} className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-700">
                Sign in with Google
            </button>
            {/* Add other sign-in options as needed */}
        </div>
    );
};

export default SignInModal;