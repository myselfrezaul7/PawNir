export interface SharePayload {
  title: string;
  text: string;
  url?: string;
}

export type ShareResult = "shared" | "copied" | "cancelled" | "failed";

/**
 * Triggers native mobile share sheet (WhatsApp, Messenger, SMS, etc.)
 * with instant clipboard fallback on desktop or unsupported browsers.
 */
export async function shareContent({ title, text, url }: SharePayload): Promise<ShareResult> {
  const shareUrl =
    url ?? (typeof window !== "undefined" ? window.location.href : "https://pawnir.com");

  if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
    try {
      await navigator.share({ title, text, url: shareUrl });
      return "shared";
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") {
        return "cancelled";
      }
      // Fall through to clipboard fallback when Web Share is blocked/unavailable.
    }
  }

  try {
    if (typeof navigator !== "undefined" && navigator.clipboard?.writeText) {
      await navigator.clipboard.writeText(`${title}\n${text}\n${shareUrl}`);
      return "copied";
    }
  } catch {
    return "failed";
  }

  return "failed";
}
