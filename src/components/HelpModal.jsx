import React from 'react';
import { Command, Keyboard, Sparkles } from 'lucide-react';
import { Modal } from './ui.jsx';

const shortcuts = [
  { keys: ['F2'], label: 'Start a new sale' },
  { keys: ['F3'], label: 'Open invoices' },
  { keys: ['F4'], label: 'Open products' },
  { keys: ['⌘', 'K'], label: 'Search anything' },
  { keys: ['Esc'], label: 'Close a dialog' },
];

export function HelpModal({ onClose }) {
  return (
    <Modal
      eyebrow="A LITTLE HELP FROM THE COUNTER"
      title="Help & keyboard shortcuts"
      onClose={onClose}
      size="modal-medium"
      footer={<button className="button button-dark" onClick={onClose}>Got it</button>}
    >
      <div className="help-intro">
        <span className="help-icon"><Sparkles size={20} /></span>
        <div>
          <strong>This demo is fully interactive.</strong>
          <p>Everything you add is saved in this browser. Products, customers, invoices, stock and settings all update live across the workspace.</p>
        </div>
      </div>

      <h3 className="help-section-title"><Keyboard size={15} /> Keyboard shortcuts</h3>
      <div className="shortcut-list">
        {shortcuts.map((shortcut) => (
          <div key={shortcut.label}>
            <span>{shortcut.label}</span>
            <span className="shortcut-keys">
              {shortcut.keys.map((key) => <kbd key={key}>{key}</kbd>)}
            </span>
          </div>
        ))}
      </div>

      <h3 className="help-section-title"><Command size={15} /> What you can do</h3>
      <ul className="help-list">
        <li><strong>Ring up a sale</strong> with products, quantity, customer, discount, GST and payment method.</li>
        <li><strong>Manage the menu</strong> by adding products, editing prices, restocking and setting low-stock alerts.</li>
        <li><strong>Keep regulars close</strong> with customer profiles, order history and one-click repeat sales.</li>
        <li><strong>Stay on top of money</strong> with invoice filters, pending payments, reports and CSV exports.</li>
        <li><strong>Make it yours</strong> in Settings — business details, tax rate, invoice numbering and alerts.</li>
      </ul>

      <p className="help-footnote">
        Hunner Bakery is a frontend demo. The database schema lives in <code>database/schema.sql</code>, ready for the API build.
      </p>
    </Modal>
  );
}
