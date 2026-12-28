interface JsonLdProps {
  data: Record<string, unknown>;
}

/**
 * Renders sanitized JSON-LD structured data for search engines.
 * Escapes `<` so serialized user/content strings cannot break out of the script tag.
 */
export function JsonLd({ data }: JsonLdProps) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
