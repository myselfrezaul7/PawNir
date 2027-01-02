"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

interface NearViewportProps {
  children: ReactNode;
  minHeight?: number;
  rootMargin?: string;
  className?: string;
}

/**
 * Defers mounting heavy interactive subtrees (such as below-the-fold WebGL2 Liquid Glass controls)
 * until the user scrolls near them, while preserving layout space to prevent CLS.
 */
export function NearViewport({
  children,
  minHeight = 260,
  rootMargin = "320px 0px",
  className = "",
}: NearViewportProps) {
  const sentinelRef = useRef<HTMLDivElement | null>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (visible) return;
    const node = sentinelRef.current;
    if (!node || typeof IntersectionObserver === "undefined") {
      setVisible(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [rootMargin, visible]);

  return (
    <div
      ref={sentinelRef}
      className={className}
      style={visible ? undefined : { minHeight }}
    >
      {visible ? children : null}
    </div>
  );
}
