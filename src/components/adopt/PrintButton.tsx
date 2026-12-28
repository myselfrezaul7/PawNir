"use client";

import { Printer } from "lucide-react";
import { GlassButton } from "@/components/liquid-glass";

export function PrintButton() {
  return (
    <GlassButton
      material="tinted"
      onClick={() => window.print()}
      className="min-h-11 bg-emerald-700 text-white hover:bg-emerald-800 print:hidden dark:bg-emerald-600"
    >
      <Printer className="size-4" /> Print Agreement
    </GlassButton>
  );
}
