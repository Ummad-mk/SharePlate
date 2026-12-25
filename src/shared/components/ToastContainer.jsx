import { AlertCircle, AlertTriangle, Bell, CheckCircle2, X } from 'lucide-react';
import { useToast } from '@/shared/context/ToastContext.jsx';

const ICONS = {
  success: CheckCircle2,
  warning: AlertTriangle,
  danger: AlertCircle,
  info: Bell
};

const ICON_COLORS = {
  success: 'var(--color-success)',
  warning: 'var(--color-saffron-dark)',
  danger: 'var(--color-danger)',
  info: 'var(--color-primary)'
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => {
        const Icon = ICONS[t.type] || ICONS.info;
        const color = ICON_COLORS[t.type] || ICON_COLORS.info;
        return (
          <div key={t.id} className={`toast toast-${t.type}`}>
            <Icon size={18} strokeWidth={1.75} style={{ color, flexShrink: 0 }} />
            <div style={{ flex: 1 }}>{t.message}</div>
            <button
              type="button"
              className="toast-close-btn"
              onClick={() => dismissToast(t.id)}
              style={{ color: 'var(--color-text-muted)', display: 'inline-flex', alignItems: 'center' }}
              aria-label="Close"
            >
              <X size={16} strokeWidth={1.75} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
