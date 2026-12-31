import { Suspense } from "react";
import { ResetPasswordForm } from "@/components/auth/AuthForms";

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#06090f]" />}>
      <ResetPasswordForm />
    </Suspense>
  );
}
