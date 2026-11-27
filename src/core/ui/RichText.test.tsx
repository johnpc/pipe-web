import { render } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { RichText } from './RichText';

describe('RichText', () => {
  it('renders sanitized HTML with safe links', () => {
    const { container } = render(
      <RichText html='Hi <script>alert(1)</script><a href="https://x.test" onclick="x()">x</a>' />,
    );
    expect(container.querySelector('script')).toBeNull();
    const a = container.querySelector('a');
    expect(a).toHaveAttribute('href', 'https://x.test');
    expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    expect(a).not.toHaveAttribute('onclick');
  });
  it('turns plain text into paragraphs with linkified URLs', () => {
    const { container } = render(<RichText text={'line one\nsee https://pipe.test/a'} className="extra" />);
    expect(container.querySelector('br')).not.toBeNull();
    expect(container.querySelector('a')).toHaveTextContent('https://pipe.test/a');
    expect(container.firstElementChild?.className).toContain('extra');
  });
  it('renders nothing for empty content', () => {
    const { container } = render(<RichText text="" />);
    expect(container.firstElementChild).toBeNull();
  });
});
