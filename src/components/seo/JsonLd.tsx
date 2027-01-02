interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders sanitized JSON-LD structured data for search engines.
 * Escapes `<`, `>`, `\u2028`, and `\u2029` so serialized strings cannot break out of script tags.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data)
          .replace(/</g, "\\u003c")
          .replace(/>/g, "\\u003e")
          .replace(/\u2028/g, "\\u2028")
          .replace(/\u2029/g, "\\u2029"),
      }}
    />
  );
}
