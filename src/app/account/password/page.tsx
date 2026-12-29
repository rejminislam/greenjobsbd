import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/AuthCard";
import { NewPasswordForm } from "@/components/AuthForms";
import { requireUser } from "@/lib/auth";

export const metadata: Metadata = { title: "Change password", robots: { index: false } };

export default function PasswordPage() {
  return (
    <AuthCard title="Choose a new password">
      <Suspense fallback={null}>
        <Gate />
      </Suspense>
    </AuthCard>
  );
}

async function Gate() {
  await requireUser(undefined, "/account/password");
  return <NewPasswordForm />;
}
