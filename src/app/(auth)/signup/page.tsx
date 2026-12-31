import { SignupForm } from "@/components/auth/AuthForms";
import { getEnabledSocialProviders } from "@/lib/auth/auth";

export const dynamic = "force-dynamic";

export default function SignupPage() {
  return <SignupForm socialProviders={getEnabledSocialProviders()} />;
}
