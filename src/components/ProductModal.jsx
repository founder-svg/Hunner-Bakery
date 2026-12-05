import React, { useState } from 'react';
import { Check } from 'lucide-react';
import { categories, colorOptions, emojiOptions } from '../data/seed.js';
import { toNumber } from '../lib/utils.js';
import { Field, Modal } from './ui.jsx';

export function ProductModal({ product, onClose, onSave, settings }) {
  const [form, setForm] = useState(() => ({
    name: product?.name || '',
    category: product?.category || categories[0],
    price: product?.price ?? '',
    cost: product?.cost ?? '',
    stock: product?.stock ?? 0,
    lowStock: product?.lowStock ?? settings.lowStockThreshold,
    emoji: product?.emoji || '🥐',
    color: product?.color || 'peach',
  }));
  const [error, setError] = useState('');

  const update = (patch) => setForm((current) => ({ ...current, ...patch }));

  const save = () => {
    if (!form.name.trim()) {
      setError('Please give this bake a name.');
      return;
    }
    if (form.price === '' || toNumber(form.price) < 0) {
      setError('Please enter a valid selling price.');
      return;
    }
    onSave({
      ...product,
      name: form.name.trim(),
      category: form.category,
      price: toNumber(form.price),
      cost: toNumber(form.cost),
      stock: Math.max(0, toNumber(form.stock)),
      lowStock: Math.max(0, toNumber(form.lowStock)),
      emoji: form.emoji || '🥐',
      color: form.color,
    });
  };

  return (
    <Modal
      eyebrow={product ? 'EDIT PRODUCT' : 'ADD TO THE DISPLAY'}
      title={product ? product.name : 'New product'}
      onClose={onClose}
      size="modal-medium"
      footer={(
        <>
          <button className="button button-light" onClick={onClose}>Cancel</button>
          <button className="button button-dark" onClick={save}>
            <Check size={15} /> {product ? 'Save changes' : 'Add product'}
          </button>
        </>
      )}
    >
      <div className="form-grid">
        <Field label="Product name" className="full">
          <input
            value={form.name}
            onChange={(event) => update({ name: event.target.value })}
            placeholder="e.g. Cardamom Bun"
            autoFocus
          />
        </Field>
        <Field label="Category">
          <select value={form.category} onChange={(event) => update({ category: event.target.value })}>
            {categories.map((category) => <option key={category}>{category}</option>)}
          </select>
        </Field>
        <Field label="Selling price (₹)">
          <input
            type="number"
            min="0"
            step="1"
            value={form.price}
            onChange={(event) => update({ price: event.target.value })}
            placeholder="0"
          />
        </Field>
        <Field label="Cost price (₹)" hint="Used to estimate your margin.">
          <input
            type="number"
            min="0"
            step="1"
            value={form.cost}
            onChange={(event) => update({ cost: event.target.value })}
            placeholder="0"
          />
        </Field>
        <Field label="Stock on hand">
          <input
            type="number"
            min="0"
            step="1"
            value={form.stock}
            onChange={(event) => update({ stock: event.target.value })}
          />
        </Field>
        <Field label="Low stock alert at">
          <input
            type="number"
            min="0"
            step="1"
            value={form.lowStock}
            onChange={(event) => update({ lowStock: event.target.value })}
          />
        </Field>
        <Field label="Pick an emoji">
          <input
            value={form.emoji}
            onChange={(event) => update({ emoji: event.target.value.slice(0, 4) })}
            maxLength={4}
            className="emoji-input"
          />
        </Field>
        <div className="emoji-options full">
          {emojiOptions.map((emoji) => (
            <button
              type="button"
              key={emoji}
              className={form.emoji === emoji ? 'selected' : ''}
              onClick={() => update({ emoji })}
            >
              {emoji}
            </button>
          ))}
        </div>
        <div className="color-options full">
          <span className="color-options-label">CARD COLOUR</span>
          <div>
            {colorOptions.map((color) => (
              <button
                type="button"
                key={color.id}
                aria-label={color.label}
                title={color.label}
                className={`color-swatch ${color.id} ${form.color === color.id ? 'selected' : ''}`}
                onClick={() => update({ color: color.id })}
              />
            ))}
          </div>
        </div>
      </div>
      {error && <p className="form-error">{error}</p>}
    </Modal>
  );
}
