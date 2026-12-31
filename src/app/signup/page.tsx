import type { Metadata } from "next";
import Link from "next/link";
import AuthForm from "@/components/AuthForm";
import AuthShell from "@/components/AuthShell";
import { redirectIfAuthenticated, signup } from "@/lib/actions/auth";

export const metadata: Metadata = {
  title: "Start your free trial | AdOrbit",
};

export default async function SignupPage() {
  await redirectIfAuthenticated();

  return (
    <AuthShell
      title={
        <>
          {/* Phones and tablets: keep "14-day" together when the title wraps. lg+: the original single text run. */}
          <span className="lg:hidden">
            Start your <span className="whitespace-nowrap">14-day</span> free trial
          </span>
          <span className="hidden lg:inline">Start your 14-day free trial</span>
        </>
      }
      subtitle="No credit card required. Your workspace comes preloaded with demo data until you connect ad accounts."
      footer={
        <>
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-primary-light hover:underline">
            Log in
          </Link>
        </>
      }
    >
      <AuthForm
        action={signup}
        submitLabel="Create my workspace"
        pendingLabel="Creating workspace…"
        fields={[
          { id: "name", label: "Your name", type: "text", placeholder: "Alex Rivera", autoComplete: "name" },
          { id: "company", label: "Company (optional)", type: "text", placeholder: "Acme Inc.", autoComplete: "organization", required: false },
          { id: "email", label: "Work email", type: "email", placeholder: "you@company.com", autoComplete: "email" },
          { id: "password", label: "Password", type: "password", placeholder: "At least 8 characters", autoComplete: "new-password", minLength: 8 },
        ]}
      />
    </AuthShell>
  );
}
