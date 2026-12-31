import { LoginForm } from "@/components/auth/AuthForms";
import { getEnabledSocialProviders } from "@/lib/auth/auth";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  return <LoginForm socialProviders={getEnabledSocialProviders()} />;
}
