import React from 'react';
import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import {
  BilingualStamp,
  DispatchChit,
  HashiyaCard,
  JaliDivider,
  KashiFrieze,
  KhatamLoader,
  MehrabArchFrame,
  MuhrSeal,
} from '../index.js';

describe('Heritage UI Motifs', () => {
  it('renders KhatamLoader with accessible status role and SharePlate label', () => {
    render(<KhatamLoader fullScreen />);
    expect(screen.getByRole('status')).toBeInTheDocument();
    expect(screen.getByText('SharePlate')).toBeInTheDocument();
  });

  it('renders MuhrSeal, BilingualStamp, and DispatchChit cleanly', () => {
    render(
      <DispatchChit
        id="SP-LHR-01"
        status="in_transit"
        headerRight={<BilingualStamp area="Gulberg III" />}
        footer={<MuhrSeal label="Verified Handover" />}
      >
        <span>40 servings</span>
      </DispatchChit>
    );
    expect(screen.getByText('SP-LHR-01')).toBeInTheDocument();
    expect(screen.getByText('Gulberg III')).toBeInTheDocument();
    expect(screen.getByText('Verified Handover')).toBeInTheDocument();
  });

  it('renders structural motifs without errors', () => {
    const { container } = render(
      <>
        <KashiFrieze size="sm" />
        <JaliDivider />
        <HashiyaCard>Card</HashiyaCard>
        <MehrabArchFrame alt="Arch" />
      </>
    );
    expect(container.querySelector('.sp-kashi-frieze--sm')).toBeInTheDocument();
    expect(container.querySelector('.sp-jali-divider')).toBeInTheDocument();
    expect(container.querySelector('.sp-hashiya-card')).toBeInTheDocument();
    expect(container.querySelector('.sp-mehrab-frame')).toBeInTheDocument();
  });
});
