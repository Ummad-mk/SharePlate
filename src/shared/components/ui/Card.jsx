import React from 'react';

export function Card({
  status,
  padding = 'md',
  interactive = false,
  as: Component = 'div',
  className = '',
  children,
  ...rest
}) {
  const classes = [
    'sp-card',
    `sp-card--pad-${padding}`,
    interactive ? 'sp-card--interactive' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Component
      className={classes}
      data-status={status || undefined}
      {...rest}
    >
      {children}
    </Component>
  );
}

export function CardHeader({ className = '', children, ...rest }) {
  return (
    <div className={`sp-card-header ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export function CardBody({ className = '', children, ...rest }) {
  return (
    <div className={`sp-card-body ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export function CardFooter({ className = '', children, ...rest }) {
  return (
    <div className={`sp-card-footer ${className}`.trim()} {...rest}>
      {children}
    </div>
  );
}

export default Card;
