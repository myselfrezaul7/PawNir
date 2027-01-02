"use client";

import { useEffect, type ReactNode } from "react";
import { ThemeProvider as NextThemesProvider } from "next-themes";
import { GlassSurfaceProvider, setGlassTempo } from "@/components/liquid-glass";
import { GlassToaster } from "@/components/liquid-glass/glass-toast";
import { GlobalSearchModal } from "@/components/shared/GlobalSearchModal";
import { AuthProvider } from "@/contexts/AuthContext";
import { LanguageProvider } from "@/contexts/LanguageContext";

export function ThemeProvider({ children }: { children: ReactNode }) {
  useEffect(() => {
    setGlassTempo("quick");
  }, []);

  return (
    <NextThemesProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <GlassSurfaceProvider surface="hybrid">
        <LanguageProvider>
          <AuthProvider>
            {children}
            <GlobalSearchModal />
            <GlassToaster side="top" align="center" />
          </AuthProvider>
        </LanguageProvider>
      </GlassSurfaceProvider>
    </NextThemesProvider>
  );
}
