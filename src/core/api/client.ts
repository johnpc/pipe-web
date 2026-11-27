// The only network layer. `fetchJson` takes its fetch so tests inject one; a
// non-2xx or an error envelope becomes a typed PipedError the UI can word.
export type PipedErrorKind = 'no-instance' | 'http' | 'network' | 'decode';

export class PipedError extends Error {
  constructor(
    readonly kind: PipedErrorKind,
    message: string,
    readonly status?: number,
  ) {
    super(message);
    this.name = 'PipedError';
  }
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface ClientDeps {
  fetch?: FetchLike;
  signal?: AbortSignal;
}

export async function fetchJson<T>(url: string, deps: ClientDeps = {}): Promise<T> {
  const doFetch = deps.fetch ?? ((i, init): Promise<Response> => fetch(i, init));
  let res: Response;
  try {
    res = await doFetch(url, { signal: deps.signal ?? null, headers: { accept: 'application/json' } });
  } catch (e) {
    if (e instanceof DOMException && e.name === 'AbortError') throw e;
    throw new PipedError('network', `Could not reach ${new URL(url).host}`);
  }
  if (!res.ok) throw new PipedError('http', await describeHttp(res), res.status);
  try {
    const body: unknown = await res.json();
    if (isErrorEnvelope(body)) throw new PipedError('http', body.message ?? body.error, res.status);
    return body as T;
  } catch (e) {
    if (e instanceof PipedError) throw e;
    throw new PipedError('decode', 'The instance returned something that is not JSON');
  }
}

interface ErrorEnvelope {
  error: string;
  message?: string;
}
function isErrorEnvelope(body: unknown): body is ErrorEnvelope {
  return typeof body === 'object' && body !== null && typeof (body as ErrorEnvelope).error === 'string';
}

async function describeHttp(res: Response): Promise<string> {
  try {
    const body: unknown = await res.json();
    if (isErrorEnvelope(body)) return body.message ?? body.error;
  } catch {
    // not JSON
  }
  return res.status === 404 ? 'Not found on this instance' : `The instance answered ${res.status}`;
}

/** Wording for the UI. Kept here so every screen says the same thing. */
export function describeError(e: unknown): string {
  if (e instanceof PipedError) {
    if (e.kind === 'no-instance') return 'Choose a Piped instance in Settings first.';
    return e.message;
  }
  return e instanceof Error ? e.message : 'Something went wrong';
}
