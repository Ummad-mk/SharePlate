import React from 'react';

export function Button({
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  className = '',
  disabled = false,
  type = 'button',
  children,
  ...rest
}) {
  const classes = [
    'sp-btn',
    `sp-btn--${variant}`,
    `sp-btn--${size}`,
    fullWidth ? 'sp-btn--full' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button
      type={type}
      className={classes}
      disabled={disabled || loading}
      aria-busy={loading || undefined}
      {...rest}
    >
      {loading ? <span className="sp-spinner" aria-hidden="true" /> : null}
      {children}
    </button>
  );
}

export function IconButton({
  size = 'md',
  className = '',
  type = 'button',
  children,
  ...rest
}) {
  const classes = ['sp-icon-btn', `sp-icon-btn--${size}`, className]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {children}
    </button>
  );
}

export default Button;
