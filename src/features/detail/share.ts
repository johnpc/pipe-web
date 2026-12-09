import { toasts } from '../../core/ui/toast';

type ShareFn = (data: ShareData) => Promise<void>;
type CopyFn = (text: string) => Promise<void>;

export interface ShareDeps {
  share?: ShareFn | undefined;
  copy?: CopyFn | undefined;
}

/** The page's own link for this video: YouTube's `/watch?v=` shape on our host, so links swap both ways. */
export function shareUrl(videoId: string, origin = window.location.origin): string {
  return `${origin}/watch?v=${encodeURIComponent(videoId)}`;
}

const nativeShare = (): ShareFn | undefined =>
  typeof navigator.share === 'function' ? (d) => navigator.share(d) : undefined;
const clipboardCopy: CopyFn = (text) => navigator.clipboard.writeText(text);
const isAbort = (e: unknown): boolean => e instanceof Error && e.name === 'AbortError';

async function deliver(title: string, url: string, share: ShareFn | undefined, copy: CopyFn): Promise<void> {
  if (share) return share({ title, url });
  await copy(url);
  toasts.show('Link copied');
}

/** Native share sheet where the browser has one, else the link goes to the clipboard with a toast. */
export async function shareVideo(title: string, url: string, deps: ShareDeps = {}): Promise<void> {
  try {
    await deliver(title, url, 'share' in deps ? deps.share : nativeShare(), deps.copy ?? clipboardCopy);
  } catch (e) {
    if (!isAbort(e)) toasts.show('Couldn’t share this video');
  }
}
