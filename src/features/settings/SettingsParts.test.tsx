import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import { Row, Section, Toggle } from './SettingsParts';

describe('SettingsParts', () => {
  it('Section is a labelled region with an optional footer', () => {
    const { rerender } = render(
      <Section title="Playback" footer="Notes">
        <Row label="Speed">
          <span>1×</span>
        </Row>
      </Section>,
    );
    expect(screen.getByRole('region', { name: 'Playback' })).toBeInTheDocument();
    expect(screen.getByText('Notes')).toBeInTheDocument();
    expect(screen.getByText('Speed')).toBeInTheDocument();
    expect(screen.getByText('1×')).toBeInTheDocument();
    rerender(
      <Section title="Plain">
        <Row label="Only" />
      </Section>,
    );
    expect(screen.queryByText('Notes')).toBeNull();
  });
  it('Toggle is a switch that reports its next value', async () => {
    const onChange = vi.fn();
    const { rerender } = render(
      <Toggle label="SponsorBlock" hint="Skips" checked={false} onChange={onChange} />,
    );
    const toggle = screen.getByRole('switch', { name: /SponsorBlock/ });
    expect(toggle).not.toBeChecked();
    expect(screen.getByText('Skips')).toBeInTheDocument();
    await userEvent.click(toggle);
    expect(onChange).toHaveBeenCalledWith(true);
    rerender(<Toggle label="SponsorBlock" checked onChange={onChange} />);
    expect(screen.getByRole('switch')).toBeChecked();
    expect(screen.queryByText('Skips')).toBeNull();
  });
});
