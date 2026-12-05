import React from 'react';
import { ArrowRight, Check, Clock3, Copy, Printer } from 'lucide-react';
import { formatDate, formatDateTime, money } from '../lib/utils.js';
import { WIXFOX, wixfoxWhatsAppUrl } from '../lib/brand.js';
import { IconButton, Modal, StatusPill } from './ui.jsx';
import { WixfoxMark } from './WixfoxMark.jsx';

export function InvoiceModal({ invoice, settings, onClose, onMarkPaid, onDuplicate }) {
  if (!invoice) return null;

  const taxEnabled = settings.taxEnabled && invoice.tax > 0;

  return (
    <Modal
      eyebrow="INVOICE PREVIEW"
      title={`Invoice ${invoice.id}`}
      onClose={onClose}
      size="modal-invoice"
      className="invoice-modal"
      actions={<IconButton label="Print invoice" onClick={() => window.print()}><Printer size={17} /></IconButton>}
      footer={(
        <>
          <div className="invoice-foot-status">
            <StatusPill status={invoice.status} />
            <small>{invoice.method} · {formatDateTime(invoice.date)}</small>
          </div>
          <div className="invoice-foot-actions">
            <button className="button button-light" onClick={() => onDuplicate(invoice)}>
              <Copy size={15} /> Duplicate
            </button>
            {invoice.status === 'Pending' && (
              <button className="button button-light" onClick={() => onMarkPaid(invoice.id)}>
                <Check size={15} /> Mark paid
              </button>
            )}
            <button className="button button-dark" onClick={() => window.print()}>
              <Printer size={15} /> Print
            </button>
          </div>
        </>
      )}
    >
      <div className="print-invoice">
        <div className="receipt-brand">
          <span className="brand-mark"><img src={`${import.meta.env.BASE_URL}hunner-logo.png`} alt="Hunner Bakery logo" /></span>
          <div>
            <strong>{settings.businessName}</strong>
            <small>{settings.tagline}</small>
          </div>
        </div>
        <p className="receipt-address">
          {settings.address}
          <br />
          {settings.email} · {settings.phone}
          {settings.gstin && <><br />GSTIN: {settings.gstin}</>}
        </p>

        <div className="receipt-divider" />

        <div className="receipt-meta">
          <span><small>INVOICE</small><strong>{invoice.id}</strong></span>
          <span><small>DATE</small><strong>{formatDate(invoice.date)}</strong></span>
          <span><small>PAYMENT</small><strong>{invoice.method}</strong></span>
        </div>

        <div className="receipt-customer">
          <small>BILLED TO</small>
          <strong>{invoice.customerName}</strong>
        </div>

        <div className="receipt-lines">
          <div className="receipt-line receipt-line-head">
            <span>ITEM</span><span>QTY</span><span>AMOUNT</span>
          </div>
          {invoice.items.map((item) => (
            <div className="receipt-line" key={`${invoice.id}-${item.productId}-${item.name}`}>
              <span>
                <strong>{item.name}</strong>
                <small>{money(item.price)} each</small>
              </span>
              <span>{item.quantity}</span>
              <span>{money(item.price * item.quantity)}</span>
            </div>
          ))}
        </div>

        <div className="receipt-summary">
          <div><span>Subtotal</span><strong>{money(invoice.subtotal)}</strong></div>
          {invoice.discount > 0 && <div><span>Discount</span><strong>− {money(invoice.discount)}</strong></div>}
          {taxEnabled && <div><span>GST ({settings.taxRate}%)</span><strong>{money(invoice.tax)}</strong></div>}
          <div className="receipt-total"><span>Total</span><strong>{money(invoice.total)}</strong></div>
        </div>

        <div className={`receipt-paid ${invoice.status === 'Pending' ? 'pending' : ''}`}>
          {invoice.status === 'Pending' ? <Clock3 size={13} /> : <Check size={13} />}
          {invoice.status === 'Pending' ? 'PAYMENT PENDING' : `PAID VIA ${String(invoice.method).toUpperCase()}`}
        </div>

        {invoice.notes && <p className="receipt-note">Note: {invoice.notes}</p>}
        <p className="receipt-thanks">{settings.footerNote}</p>
        <p className="receipt-terms">{settings.terms}</p>

        <div className="receipt-wixfox">
          <div className="receipt-wixfox-brand">
            <WixfoxMark size={34} />
            <div>
              <small>POWERED BY</small>
              <strong>WixFox <span>Digital Solutions</span></strong>
            </div>
          </div>
          <p className="receipt-wixfox-title">Want a billing system like this for your business?</p>
          <p className="receipt-wixfox-copy">
            Custom POS, GST invoices, inventory &amp; reports — built to win you more sales.
          </p>
          <a
            className="receipt-wixfox-cta"
            href={wixfoxWhatsAppUrl('receipt')}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Book a free billing software demo with WixFox on WhatsApp"
          >
            Book a free demo <ArrowRight size={12} />
          </a>
          <div className="receipt-wixfox-contact">
            <span>{WIXFOX.website}</span>
            <span>{WIXFOX.phoneLabel}</span>
          </div>
          <small className="receipt-wixfox-proof">{WIXFOX.proof}</small>
        </div>
      </div>
    </Modal>
  );
}
