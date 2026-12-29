import type { Metadata } from "next";
import { Suspense } from "react";
import { AuthCard } from "@/components/AuthCard";
import { SignupForm } from "@/components/AuthForms";

export const metadata: Metadata = { title: "Create an account" };

export default function SignupPage(props: PageProps<"/signup">) {
  return (
    <AuthCard title="Create your account" intro="Free for job seekers and employers. You can browse jobs without an account.">
      <Suspense fallback={null}>
        <Form searchParams={props.searchParams} />
      </Suspense>
    </AuthCard>
  );
}

async function Form({ searchParams }: { searchParams: PageProps<"/signup">["searchParams"] }) {
  const params = await searchParams;
  return <SignupForm initialRole={params.as === "recruiter" ? "recruiter" : "applicant"} />;
}
