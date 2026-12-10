import React from 'react';

export function Tabs({ items = [], activeId, onChange, className = '' }) {
  return (
    <div className={`sp-tabs ${className}`.trim()} role="tablist">
      {items.map((item) => {
        const selected = item.id === activeId;
        return (
          <button
            key={item.id}
            type="button"
            role="tab"
            aria-selected={selected}
            className="sp-tab"
            onClick={() => onChange && onChange(item.id)}
          >
            {item.icon ? <span aria-hidden="true">{item.icon}</span> : null}
            <span>{item.label}</span>
            {typeof item.count === 'number' ? (
              <span className="sp-tab-count">{item.count}</span>
            ) : null}
          </button>
        );
      })}
    </div>
  );
}

export default Tabs;
