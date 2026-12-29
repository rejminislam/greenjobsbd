import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/AuthCard";
import { LoginForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Admin login", robots: { index: false } };

// Same login as everyone else; it just takes admins straight to the dashboard.
// Admin rights come from the account itself (see the ADMINS part of supabase/schema.sql).
export default function AdminLoginPage(props: PageProps<"/admin/login">) {
  return (
    <AuthCard title="Admin login" intro="For the GreenJobsBD team.">
      <Suspense fallback={null}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/admin/login">["searchParams"] }) {
  const params = await searchParams;
  return <LoginForm next="/admin" linkError={params.error === "link"} admin />;
}
