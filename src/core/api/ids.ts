// Pure helpers that turn Piped's relative `url` fields into ids. Piped gives
// `/watch?v=<id>`, `/channel/<id>`, `/playlist?list=<id>`.
export function videoIdFrom(url: string): string {
  const m = /[?&]v=([^&]+)/.exec(url);
  return m?.[1] ?? url.replace(/^\/+/, '');
}

export function channelIdFrom(url: string | null | undefined): string | null {
  if (!url) return null;
  const m = /\/channel\/([^/?#]+)/.exec(url);
  return m?.[1] ?? null;
}

export function playlistIdFrom(url: string): string {
  const m = /[?&]list=([^&]+)/.exec(url);
  return m?.[1] ?? url.replace(/^\/+/, '');
}
