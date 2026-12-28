import type { Metadata } from "next";
import { PageShell } from "@/components/layout/PageShell";
import { LoginClient } from "@/components/account/LoginClient";

export const metadata: Metadata = {
  title: "Login — PawNir",
  description:
    "Sign in with Google or email to access your PawNir profile, favorites, badges, and rescue reports.",
  robots: { index: false, follow: false },
};

export default function LoginPage() {
  return (
    <PageShell>
      <div className="py-8 sm:py-14">
        <LoginClient />
      </div>
    </PageShell>
  );
}
