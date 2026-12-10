import React, { useEffect } from 'react';
import { X } from 'lucide-react';
import { Button, IconButton } from './Button.jsx';

export function Modal({
  open,
  onClose,
  title,
  size = 'md',
  footer,
  children,
  className = '',
}) {
  useEffect(() => {
    if (!open) return undefined;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape' && onClose) onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="sp-modal-backdrop"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget && onClose) onClose();
      }}
    >
      <div
        className={`sp-modal sp-modal--${size} ${className}`.trim()}
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === 'string' ? title : 'Dialog'}
      >
        <div className="sp-modal-header">
          {title ? <h2 className="sp-modal-title">{title}</h2> : <span />}
          {onClose ? (
            <IconButton size="sm" aria-label="Close dialog" onClick={onClose}>
              <X size={16} />
            </IconButton>
          ) : null}
        </div>
        <div>{children}</div>
        {footer ? <div className="sp-modal-footer">{footer}</div> : null}
      </div>
    </div>
  );
}

export function ConfirmDialog({
  open,
  title = 'Confirm action',
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'primary',
  loading = false,
  onConfirm,
  onCancel,
}) {
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" onClick={onCancel} disabled={loading}>
            {cancelLabel}
          </Button>
          <Button
            variant={tone === 'danger' ? 'danger' : 'green'}
            onClick={onConfirm}
            loading={loading}
          >
            {confirmLabel}
          </Button>
        </>
      }
    >
      <p style={{ margin: 0, color: 'var(--text-default)' }}>{message}</p>
    </Modal>
  );
}

export default Modal;
