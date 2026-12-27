"use client";

import { ThemeProvider as NextThemesProvider } from "next-themes";
import type { ReactNode } from "react";
import { LanguageProvider } from "@/contexts/LanguageContext";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";

export function ThemeProvider({ children }: { children: ReactNode }) {
  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <LanguageProvider>
        {children}
        <GlassToaster side="bottom" align="center" />
      </LanguageProvider>
    </NextThemesProvider>
  );
}
