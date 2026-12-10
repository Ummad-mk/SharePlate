import React from 'react';
import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button, StatusPill, Table, Modal, OTPDisplay } from '../index.js';

describe('UI Primitives', () => {
  it('renders Button with variant, loading state, and click handler', () => {
    const onClick = vi.fn();
    const { rerender } = render(
      <Button variant="green" size="md" onClick={onClick}>
        Save meal
      </Button>
    );
    const btn = screen.getByRole('button', { name: /save meal/i });
    expect(btn.className).toContain('sp-btn--green');
    fireEvent.click(btn);
    expect(onClick).toHaveBeenCalledTimes(1);

    rerender(
      <Button variant="green" loading>
        Saving
      </Button>
    );
    expect(screen.getByRole('button')).toBeDisabled();
  });

  it('normalizes StatusPill aliases to unified vocabulary', () => {
    const { rerender } = render(<StatusPill status="completed" />);
    expect(screen.getByText('Delivered').className).toContain('sp-pill--delivered');

    rerender(<StatusPill status="in_progress" />);
    expect(screen.getByText('In transit').className).toContain('sp-pill--in_transit');
  });

  it('renders Table columns, rows, and mobile datalist', () => {
    const columns = [
      { key: 'name', label: 'Donor' },
      { key: 'meals', label: 'Meals' },
    ];
    const rows = [{ id: '1', name: 'Al-Noor Kitchen', meals: 45 }];
    render(<Table columns={columns} rows={rows} />);
    expect(screen.getAllByText('Al-Noor Kitchen').length).toBeGreaterThanOrEqual(1);
    expect(screen.getAllByText('45').length).toBeGreaterThanOrEqual(1);
  });

  it('renders Modal when open and closes on Escape', () => {
    const onClose = vi.fn();
    render(
      <Modal open title="Confirm claim" onClose={onClose}>
        <p>Body</p>
      </Modal>
    );
    expect(screen.getByRole('dialog')).toBeInTheDocument();
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders OTPDisplay with code and remaining minutes', () => {
    render(<OTPDisplay code="4821" secondsRemaining={900} totalSeconds={1800} />);
    expect(screen.getByText('4821')).toBeInTheDocument();
    expect(screen.getByText('15m')).toBeInTheDocument();
  });
});
