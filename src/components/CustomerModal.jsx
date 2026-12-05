import React, { useState } from 'react';
import { Check, FileText, Mail, MapPin, Phone, ShoppingBag } from 'lucide-react';
import { formatDate, formatDateTime, initials, money, sum } from '../lib/utils.js';
import { Field, IconButton, Modal, StatusPill } from './ui.jsx';

const avatarColors = ['peach', 'purple', 'blue', 'green', 'orange'];

const avatarColor = (name = '') => {
  const value = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return avatarColors[value % avatarColors.length];
};

export function CustomerModal({ customer, onClose, onSave }) {
  const [form, setForm] = useState(() => ({
    name: customer?.name || '',
    email: customer?.email || '',
    phone: customer?.phone || '',
    address: customer?.address || '',
    notes: customer?.notes || '',
  }));
  const [error, setError] = useState('');

  const update = (patch) => setForm((current) => ({ ...current, ...patch }));

  const save = () => {
    if (!form.name.trim()) {
      setError('Please add the customer’s name.');
      return;
    }
    onSave({
      ...customer,
      name: form.name.trim(),
      email: form.email.trim(),
      phone: form.phone.trim(),
      address: form.address.trim(),
      notes: form.notes.trim(),
      joinedAt: customer?.joinedAt || new Date().toISOString(),
    });
  };

  return (
    <Modal
      eyebrow={customer ? 'EDIT CUSTOMER' : 'A NEW REGULAR'}
      title={customer ? customer.name : 'Add customer'}
      onClose={onClose}
      size="modal-medium"
      footer={(
        <>
          <button className="button button-light" onClick={onClose}>Cancel</button>
          <button className="button button-dark" onClick={save}>
            <Check size={15} /> {customer ? 'Save changes' : 'Add customer'}
          </button>
        </>
      )}
    >
      <div className="form-grid">
        <Field label="Full name" className="full">
          <input
            value={form.name}
            onChange={(event) => update({ name: event.target.value })}
            placeholder="e.g. Riya Kapoor"
            autoFocus
          />
        </Field>
        <Field label="Email address">
          <input
            type="email"
            value={form.email}
            onChange={(event) => update({ email: event.target.value })}
            placeholder="name@email.com"
          />
        </Field>
        <Field label="Phone number">
          <input
            value={form.phone}
            onChange={(event) => update({ phone: event.target.value })}
            placeholder="+91 98765 43210"
          />
        </Field>
        <Field label="Address" className="full">
          <input
            value={form.address}
            onChange={(event) => update({ address: event.target.value })}
            placeholder="Area, city"
          />
        </Field>
        <Field label="Notes" className="full" hint="Allergies, favourite bakes, delivery preferences — anything useful.">
          <textarea
            rows={3}
            value={form.notes}
            onChange={(event) => update({ notes: event.target.value })}
            placeholder="Anything the team should remember..."
          />
        </Field>
      </div>
      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}

export function CustomerProfile({ customer, invoices, onClose, onEdit, onStartSale, onOpenInvoice }) {
  if (!customer) return null;

  const customerInvoices = invoices
    .filter((invoice) => invoice.customerId === customer.id || invoice.customerName === customer.name)
    .sort((a, b) => new Date(b.date) - new Date(a.date));
  const paidInvoices = customerInvoices.filter((invoice) => invoice.status === 'Paid');
  const spent = sum(paidInvoices, (invoice) => invoice.total);
  const pending = sum(customerInvoices.filter((invoice) => invoice.status === 'Pending'), (invoice) => invoice.total);
  const average = paidInvoices.length ? spent / paidInvoices.length : 0;

  return (
    <Modal
      eyebrow="CUSTOMER PROFILE"
      title={customer.name}
      onClose={onClose}
      size="modal-medium"
      footer={(
        <>
          <button className="button button-light" onClick={onEdit}>Edit details</button>
          <button className="button button-dark" onClick={onStartSale}>
            <ShoppingBag size={15} /> New sale
          </button>
        </>
      )}
    >
      <div className="profile-hero">
        <span className={`profile-large-avatar ${avatarColor(customer.name)}`}>{initials(customer.name)}</span>
        <div>
          <strong>{customer.name}</strong>
          <small>Customer since {formatDate(customer.joinedAt)}</small>
          <div className="profile-contact">
            {customer.email && <span><Mail size={13} /> {customer.email}</span>}
            {customer.phone && <span><Phone size={13} /> {customer.phone}</span>}
            {customer.address && <span><MapPin size={13} /> {customer.address}</span>}
          </div>
        </div>
      </div>

      <div className="profile-stats">
        <div><strong>{customerInvoices.length}</strong><span>Orders</span></div>
        <div><strong>{money(spent)}</strong><span>Total spent</span></div>
        <div><strong>{money(average)}</strong><span>Avg. order</span></div>
        <div><strong>{money(pending)}</strong><span>Pending</span></div>
      </div>

      {customer.notes && (
        <div className="profile-note">
          <strong>A little note</strong>
          <p>{customer.notes}</p>
        </div>
      )}

      <div className="profile-history-head">
        <h3>Recent orders</h3>
        <span>{customerInvoices.length} total</span>
      </div>
      <div className="profile-history">
        {customerInvoices.slice(0, 5).map((invoice) => (
          <button key={invoice.id} onClick={() => onOpenInvoice(invoice)}>
            <span className="profile-history-icon"><FileText size={15} /></span>
            <span>
              <strong>{invoice.id}</strong>
              <small>{formatDateTime(invoice.date)} · {invoice.items.length} items</small>
            </span>
            <span className="profile-history-amount">
              <strong>{money(invoice.total)}</strong>
              <StatusPill status={invoice.status} />
            </span>
          </button>
        ))}
        {customerInvoices.length === 0 && (
          <div className="profile-history-empty">No orders yet. This could be their first visit.</div>
        )}
      </div>
    </Modal>
  );
}
