import { useToast } from '../context/ToastContext.jsx';

const ICONS = {
  success: '✅',
  warning: '⚠️',
  danger: '❌',
  info: '🔔'
};

export default function ToastContainer() {
  const { toasts, dismissToast } = useToast();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-container" aria-live="polite">
      {toasts.map((t) => (
        <div key={t.id} className={`toast toast-${t.type}`}>
          <span>{ICONS[t.type] || ICONS.info}</span>
          <div style={{ flex: 1 }}>{t.message}</div>
          <button
            type="button"
            onClick={() => dismissToast(t.id)}
            style={{ color: 'var(--color-text-muted)', fontSize: '16px', lineHeight: 1 }}
            aria-label="Close"
          >
            &times;
          </button>
        </div>
      ))}
    </div>
  );
}
