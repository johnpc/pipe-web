import { useMemo, type ReactNode } from 'react';
import { sanitizeHtml, textToHtml } from '../format/safeHtml';

/** Renders Piped HTML (or plain text) safely with pipe's link styling. */
export function RichText({
  html,
  text,
  className = '',
}: {
  html?: string | null | undefined;
  text?: string | null | undefined;
  className?: string;
}): ReactNode {
  const safe = useMemo(() => sanitizeHtml(html ?? textToHtml(text ?? '')), [html, text]);
  if (!safe) return null;
  return (
    <div
      className={`text-sm leading-relaxed break-words [&_a]:text-accent [&_a]:underline ${className}`}
      dangerouslySetInnerHTML={{ __html: safe }}
    />
  );
}
