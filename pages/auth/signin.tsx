import { GetServerSideProps } from "next";
import { getProviders, signIn, ClientSafeProvider } from "next-auth/react";

interface SignInProps {
  providers: Record<string, ClientSafeProvider>;
}

export default function SignIn({ providers }: SignInProps) {
  return (
    <div className="min-h-screen flex flex-col items-center justify-center py-2">
      <h1 className="text-3xl font-bold mb-6">Sign In</h1>
      {Object.values(providers).map((provider) => (
        <div key={provider.name} className="mb-4">
          <button
            onClick={() => signIn(provider.id, { callbackUrl: "/dashboard" })}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg"
          >
            Sign in with {provider.name}
          </button>
        </div>
      ))}
    </div>
  );
}

export const getServerSideProps: GetServerSideProps = async () => {
  const providers = await getProviders();
  return {
    props: { providers },
  };
};