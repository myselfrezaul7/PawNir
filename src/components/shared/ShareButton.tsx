"use client";

import { useState } from "react";
import { Check, Share2 } from "lucide-react";
import { toast } from "@/components/liquid-glass/glass-toast";
import { shareContent } from "@/lib/share";

interface ShareButtonProps {
  title: string;
  text: string;
  url?: string;
  label?: string;
  compact?: boolean;
  className?: string;
  ariaLabel?: string;
}

export function ShareButton({
  title,
  text,
  url,
  label = "Share",
  compact = false,
  className = "",
  ariaLabel,
}: ShareButtonProps) {
  const [copied, setCopied] = useState(false);

  const handleClick = async () => {
    const result = await shareContent({ title, text, url });
    if (result === "copied") {
      setCopied(true);
      toast.success("Link copied to share");
      window.setTimeout(() => setCopied(false), 1800);
    } else if (result === "failed") {
      toast.error("Could not share on this browser");
    }
  };

  if (compact) {
    return (
      <button
        type="button"
        onClick={() => void handleClick()}
        aria-label={ariaLabel ?? `Share ${title}`}
        title="Share"
        className={`inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground ${className}`}
      >
        {copied ? (
          <Check className="size-3.5 text-emerald-600 dark:text-emerald-400" />
        ) : (
          <Share2 className="size-3.5" />
        )}
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={() => void handleClick()}
      aria-label={ariaLabel ?? `Share ${title}`}
      className={`inline-flex min-h-11 items-center justify-center gap-1.5 rounded-full border border-border bg-surface px-4 text-xs font-semibold text-foreground transition-colors hover:bg-muted sm:text-sm ${className}`}
    >
      {copied ? (
        <Check className="size-4 text-emerald-600 dark:text-emerald-400" />
      ) : (
        <Share2 className="size-4" />
      )}
      <span>{copied ? "Copied" : label}</span>
    </button>
  );
}
