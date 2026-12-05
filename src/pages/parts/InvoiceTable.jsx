import React from 'react';
import { Ellipsis } from 'lucide-react';
import { formatDateTime, initials, money } from '../../lib/utils.js';
import { IconButton, StatusPill } from '../../components/ui.jsx';

export function InvoiceTable({ invoices, onOpen, compact = false, onRowAction }) {
  return (
    <div className={`table-scroll ${compact ? 'compact-table' : ''}`}>
      <table className="data-table">
        <thead>
          <tr>
            <th>INVOICE</th>
            <th>CUSTOMER</th>
            <th>DATE</th>
            <th>AMOUNT</th>
            <th>STATUS</th>
            <th aria-label="Actions" />
          </tr>
        </thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} className="clickable-row" onClick={() => onOpen(invoice)}>
              <td><span className="invoice-id">{invoice.id}</span></td>
              <td>
                <div className="customer-cell">
                  <span className="customer-avatar">{initials(invoice.customerName)}</span>
                  <span>{invoice.customerName}</span>
                </div>
              </td>
              <td className="muted-cell">{formatDateTime(invoice.date)}</td>
              <td className="amount-cell">{money(invoice.total)}</td>
              <td><StatusPill status={invoice.status} /></td>
              <td>
                <IconButton
                  label={`Open ${invoice.id}`}
                  onClick={(event) => {
                    event.stopPropagation();
                    onRowAction ? onRowAction(invoice) : onOpen(invoice);
                  }}
                >
                  <Ellipsis size={17} />
                </IconButton>
              </td>
            </tr>
          ))}
          {invoices.length === 0 && (
            <tr>
              <td className="empty-row" colSpan="6">No invoices found. Try adjusting your filters.</td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
