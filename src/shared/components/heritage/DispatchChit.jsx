import React from 'react';

export function DispatchChit({
  id,
  status = 'available',
  headerRight,
  footer,
  className = '',
  children,
}) {
  return (
    <div className={`sp-chit ${className}`.trim()} data-status={status}>
      <div className="sp-chit__head">
        {id ? <span className="sp-chit__id">{id}</span> : <span />}
        {headerRight}
      </div>
      <hr className="sp-chit__tear" />
      <div>{children}</div>
      {footer ? (
        <>
          <hr className="sp-chit__tear" />
          <div>{footer}</div>
        </>
      ) : null}
    </div>
  );
}

export default DispatchChit;
