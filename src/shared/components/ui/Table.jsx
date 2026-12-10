import React from 'react';

export function Table({
  columns = [],
  rows = [],
  keyField = 'id',
  emptyState = null,
  responsive = true,
  className = '',
}) {
  if (!rows.length && emptyState) {
    return emptyState;
  }

  return (
    <>
      <div
        className={`sp-table-wrap ${
          responsive ? 'sp-table-wrap--responsive' : ''
        } ${className}`.trim()}
      >
        <table className="sp-table">
          <thead>
            <tr>
              {columns.map((col) => (
                <th key={col.key}>{col.label}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.map((row, index) => (
              <tr key={row[keyField] ?? index}>
                {columns.map((col) => (
                  <td key={col.key}>
                    {col.render ? col.render(row) : row[col.key]}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {responsive ? (
        <div className="sp-datalist sp-datalist--responsive">
          {rows.map((row, index) => (
            <div key={row[keyField] ?? index} className="sp-datalist-item">
              {columns.map((col) => (
                <div key={col.key} className="sp-datalist-row">
                  <span className="sp-datalist-key">{col.label}</span>
                  <span>{col.render ? col.render(row) : row[col.key]}</span>
                </div>
              ))}
            </div>
          ))}
        </div>
      ) : null}
    </>
  );
}

export default Table;
