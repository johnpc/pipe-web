/** Builds the text a bug report wants: app version, phase, item and the recent engine events. */
export function diagnosticsText(
  version: string,
  phase: string,
  title: string | null,
  log: readonly string[],
): string {
  const head = [
    `pipe for the web ${version}`,
    `phase: ${phase}`,
    `item: ${title ?? '—'}`,
    `browser: ${navigator.userAgent}`,
  ];
  return [...head, '', ...(log.length > 0 ? log : ['(no engine events yet)'])].join('\n');
}
