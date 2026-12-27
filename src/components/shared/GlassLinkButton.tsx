"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import { GlassButton, type GlassButtonProps } from "@/components/liquid-glass";

interface GlassLinkButtonProps {
  href: string;
  external?: boolean;
  children: ReactNode;
  material?: GlassButtonProps["material"];
  size?: GlassButtonProps["size"];
  className?: string;
}

/**
 * Client-boundary wrapper so Server Components can render Liquid Glass WebGL2
 * buttons as links without triggering React.Children.only across the RSC boundary.
 */
export function GlassLinkButton({
  href,
  external = false,
  children,
  material = "clear",
  size,
  className,
}: GlassLinkButtonProps) {
  if (external) {
    return (
      <GlassButton material={material} size={size} className={className} asChild>
        <a href={href} target="_blank" rel="noopener noreferrer">
          {children}
        </a>
      </GlassButton>
    );
  }
  return (
    <GlassButton material={material} size={size} className={className} asChild>
      <Link href={href}>{children}</Link>
    </GlassButton>
  );
}
