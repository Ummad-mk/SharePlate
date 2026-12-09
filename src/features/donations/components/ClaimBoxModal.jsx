import { useState } from 'react';
import { X } from 'lucide-react';

export default function ClaimBoxModal({ donation, items, onClose, onConfirm }) {
  const [quantities, setQuantities] = useState(() => {
    const init = {};
    items.forEach((it) => {
      const id = it._id || it.id;
      const rem = it.remainingQty ?? it.totalQty ?? 1;
      init[id] = donation.allowPartial === false ? rem : Math.min(donation.minPortion || 1, rem);
    });
    return init;
  });

  const handleQtyChange = (id, max, val) => {
    const num = Math.max(0, Math.min(max, Number(val) || 0));
    setQuantities((prev) => ({ ...prev, [id]: num }));
  };

  const selectedLines = items
    .map((it) => {
      const id = it._id || it.id;
      return { itemId: id, qty: quantities[id] || 0, name: it.name };
    })
    .filter((l) => l.qty > 0);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedLines.length === 0) return;
    onConfirm(selectedLines);
  };

  return (
    <div
      className="modal-backdrop open"
      role="dialog"
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal open" style={{ display: 'block', position: 'relative', maxWidth: '520px' }}>
        <div className="modal-header">
          <h3 className="modal-title">Claim Surplus Items</h3>
          <button type="button" className="btn-icon" aria-label="Close modal" onClick={onClose}>
            <X size={16} strokeWidth={1.75} />
          </button>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="modal-body">
            {donation.minPortion > 1 && donation.allowPartial !== false && (
              <div
                style={{
                  background: 'var(--color-bg-alt)',
                  padding: 'var(--space-sm) var(--space-md)',
                  borderRadius: 'var(--radius-md)',
                  fontSize: 'var(--font-size-xs)',
                  marginBottom: 'var(--space-md)',
                  color: 'var(--color-text-secondary)'
                }}
              >
                Minimum portion per item: <strong className="tabular-nums">{donation.minPortion}</strong> (unless claiming all remaining).
              </div>
            )}

            <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-sm)' }}>
              {items.map((it) => {
                const id = it._id || it.id;
                const rem = it.remainingQty ?? it.totalQty ?? 1;
                return (
                  <div
                    key={id}
                    className="flex-between"
                    style={{
                      padding: 'var(--space-sm) var(--space-md)',
                      border: '1px solid var(--color-border)',
                      borderRadius: 'var(--radius-md)',
                      gap: 'var(--space-sm)'
                    }}
                  >
                    <div>
                      <div style={{ fontWeight: 600, fontSize: 'var(--font-size-sm)' }}>{it.name}</div>
                      <div className="tabular-nums" style={{ fontSize: 'var(--font-size-xs)', color: 'var(--color-text-muted)' }}>
                        {rem} {it.unit || 'servings'} remaining
                      </div>
                    </div>
                    <input
                      type="number"
                      className="form-control tabular-nums"
                      style={{ width: '96px', textAlign: 'center' }}
                      min={0}
                      max={rem}
                      disabled={donation.allowPartial === false || rem === 0}
                      value={quantities[id] ?? 0}
                      onChange={(e) => handleQtyChange(id, rem, e.target.value)}
                    />
                  </div>
                );
              })}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-outline btn-sm" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn btn-primary btn-sm" disabled={selectedLines.length === 0}>
              Confirm Claim ({selectedLines.length} {selectedLines.length === 1 ? 'item' : 'items'})
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
