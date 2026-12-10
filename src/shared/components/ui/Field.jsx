import React from 'react';

export function Field({
  label,
  htmlFor,
  required = false,
  hint,
  error,
  className = '',
  children,
}) {
  return (
    <div className={`sp-field ${className}`.trim()}>
      {label ? (
        <label className="sp-field-label" htmlFor={htmlFor}>
          {label}
          {required ? <span className="sp-field-req">*</span> : null}
        </label>
      ) : null}
      {children}
      {error ? (
        <span className="sp-field-error" role="alert">
          {error}
        </span>
      ) : hint ? (
        <span className="sp-field-hint">{hint}</span>
      ) : null}
    </div>
  );
}

export function Input({ error = false, className = '', ...rest }) {
  return (
    <input
      className={`sp-input ${error ? 'sp-input--error' : ''} ${className}`.trim()}
      aria-invalid={error || undefined}
      {...rest}
    />
  );
}

export function Select({ error = false, className = '', children, ...rest }) {
  return (
    <select
      className={`sp-select ${error ? 'sp-input--error' : ''} ${className}`.trim()}
      aria-invalid={error || undefined}
      {...rest}
    >
      {children}
    </select>
  );
}

export function Textarea({ error = false, className = '', ...rest }) {
  return (
    <textarea
      className={`sp-textarea ${error ? 'sp-input--error' : ''} ${className}`.trim()}
      aria-invalid={error || undefined}
      {...rest}
    />
  );
}

export function Switch({ checked = false, onChange, label, id, className = '' }) {
  return (
    <label className={`sp-switch ${className}`.trim()} htmlFor={id}>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={checked}
        className="sp-switch-track"
        onClick={() => onChange && onChange(!checked)}
      >
        <span className="sp-switch-thumb" />
      </button>
      {label ? <span>{label}</span> : null}
    </label>
  );
}

export default Field;
