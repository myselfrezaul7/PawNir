import type { ReactNode } from "react";
import { EmergencyFAB } from "@/components/layout/EmergencyFAB";
import { SiteHeader } from "@/components/layout/SiteHeader";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { MobileBottomNav } from "@/components/layout/MobileBottomNav";

export function PageShell({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col overflow-x-clip bg-background text-foreground">
      <SiteHeader />
      <main className="mx-auto w-full max-w-6xl flex-1 px-4 pb-28 pt-8 sm:px-8 sm:pt-12 md:pb-20">
        {children}
      </main>
      <SiteFooter />
      <MobileBottomNav />
      <EmergencyFAB />
    </div>
  );
}
