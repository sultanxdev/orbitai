import { redirect } from "next/navigation";
import { SignupForm } from "@/components/auth/AuthForms";
import { isSignupEnabled } from "@/lib/auth/allowlist";
import { getEnabledSocialProviders } from "@/lib/auth/auth";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  if (!isSignupEnabled()) {
    redirect("/request-access");
  }
  return <SignupForm socialProviders={getEnabledSocialProviders()} />;
}
