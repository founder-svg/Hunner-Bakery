import React, { useState } from 'react';
import { PackagePlus } from 'lucide-react';
import { Field, Modal } from './ui.jsx';

export function RestockModal({ product, onClose, onSave }) {
  const [quantity, setQuantity] = useState('10');
  const [note, setNote] = useState('');
  const amount = Number(quantity);
  const valid = Number.isSafeInteger(amount) && amount > 0;

  return (
    <Modal
      eyebrow="STOCK IN"
      title={`Restock ${product.name}`}
      onClose={onClose}
      size="modal-small"
      footer={(
        <>
          <button className="button button-light" onClick={onClose}>Cancel</button>
          <button className="button button-dark" disabled={!valid} onClick={() => onSave(amount, note.trim())}>
            <PackagePlus size={15} /> Add to stock
          </button>
        </>
      )}
    >
      <div className="restock-current">
        <span className={`inventory-image ${product.color}`}>{product.emoji}</span>
        <span><strong>{product.name}</strong><small>Current stock: {product.stock}</small></span>
      </div>
      <div className="form-grid restock-form">
        <Field label="Quantity to add">
          <input type="number" min="1" step="1" value={quantity} onChange={(event) => setQuantity(event.target.value)} autoFocus />
        </Field>
        <Field label="Stock note" hint="Optional: supplier, batch or reason.">
          <input value={note} onChange={(event) => setNote(event.target.value)} placeholder="e.g. Morning bake" />
        </Field>
      </div>
    </Modal>
  );
}
