import { describe, expect, it } from 'vitest';
import { htmlToText, sanitizeHtml, textToHtml } from './safeHtml';

describe('safeHtml', () => {
  it('keeps safe tags, strips the rest and hardens links', () => {
    const out = sanitizeHtml(
      '<p onclick="x()">Hi <script>alert(1)</script><a href="javascript:bad()" class="c">l</a> <a href="https://ok">ok</a><img src=x></p>',
    );
    expect(out).toBe(
      '<p>Hi alert(1)<a target="_blank" rel="noopener noreferrer">l</a> <a href="https://ok" target="_blank" rel="noopener noreferrer">ok</a></p>',
    );
  });
  it('converts text to html with links and breaks', () => {
    expect(textToHtml('a <b> https://x.y/z\nnext')).toBe(
      'a &lt;b&gt; <a href="https://x.y/z">https://x.y/z</a><br>next',
    );
  });
  it('reduces markup to readable text', () => {
    expect(htmlToText('<p>Hi <b>there</b> &amp; you</p><p>line<br>break</p>')).toBe(
      'Hi there & you\nline\nbreak',
    );
    expect(htmlToText('plain\ntext <3')).toBe('plain\ntext <3');
    expect(htmlToText('<p>a</p><br><br><br><p>b</p>')).toBe('a\n\nb');
    expect(htmlToText('')).toBe('');
  });
  it('returns empty for empty', () => {
    expect(sanitizeHtml('')).toBe('');
  });
});
