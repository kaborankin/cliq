// SignInPrompt.tsx
import React from 'react';

interface SignInPromptProps {
    toggleSignInModal: () => void;
}

const SignInPrompt: React.FC<SignInPromptProps> = ({ toggleSignInModal }) => {
    return (
        <p className="mb-4">
            Please <button onClick={toggleSignInModal} className="text-blue-500">sign in</button> to submit a review.
        </p>
    );
};

export default SignInPrompt;