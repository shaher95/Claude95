import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";
import { login, redirectIfAuthenticated } from "@/lib/actions/auth";

export const metadata: Metadata = {
  title: "Log in | AdOrbit",
};

export default async function LoginPage() {
  await redirectIfAuthenticated();

  return (
    <AuthShell
      title="Welcome back"
      subtitle="Log in to your AdOrbit workspace."
      footer={
        <>
          New to AdOrbit?{" "}
          <Link href="/signup" className="font-semibold text-primary-light hover:underline">
            Start a free trial
          </Link>
        </>
      }
    >
      <AuthForm
        action={login}
        submitLabel="Log in"
        pendingLabel="Logging in…"
        fields={[
          { id: "email", label: "Work email", type: "email", placeholder: "you@company.com", autoComplete: "email" },
          { id: "password", label: "Password", type: "password", placeholder: "Your password", autoComplete: "current-password" },
        ]}
      />
    </AuthShell>
  );
}
