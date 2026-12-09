import { describe, expect, it, vi } from 'vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import ClaimBoxModal from '@/features/donations/components/ClaimBoxModal.jsx';

describe('ClaimBoxModal', () => {
  const sampleItems = [
    { _id: 'item-1', name: 'Biryani Trays', unit: 'meals', totalQty: 50, remainingQty: 30 },
    { _id: 'item-2', name: 'Naan Packs', unit: 'packs', totalQty: 40, remainingQty: 20 }
  ];

  it('clamps entered quantities to item remainingQty and submits selected lines', () => {
    const onConfirm = vi.fn();
    render(
      <ClaimBoxModal
        donation={{ allowPartial: true, minPortion: 5 }}
        items={sampleItems}
        onClose={vi.fn()}
        onConfirm={onConfirm}
      />
    );

    expect(screen.getByText(/Minimum portion per item:/i)).toBeInTheDocument();

    const inputs = screen.getAllByRole('spinbutton');
    fireEvent.change(inputs[0], { target: { value: '99' } }); // exceeds 30
    expect(inputs[0]).toHaveValue(30);

    fireEvent.click(screen.getByRole('button', { name: /Confirm Claim/i }));
    expect(onConfirm).toHaveBeenCalledWith([
      { itemId: 'item-1', qty: 30, name: 'Biryani Trays' },
      { itemId: 'item-2', qty: 5, name: 'Naan Packs' }
    ]);
  });

  it('locks quantity inputs to full remainingQty when allowPartial is false', () => {
    render(
      <ClaimBoxModal
        donation={{ allowPartial: false, minPortion: 1 }}
        items={sampleItems}
        onClose={vi.fn()}
        onConfirm={vi.fn()}
      />
    );

    const inputs = screen.getAllByRole('spinbutton');
    expect(inputs[0]).toBeDisabled();
    expect(inputs[0]).toHaveValue(30);
    expect(inputs[1]).toBeDisabled();
    expect(inputs[1]).toHaveValue(20);
  });
});
