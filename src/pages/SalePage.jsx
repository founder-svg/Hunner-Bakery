import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Banknote,
  Check,
  ChevronDown,
  CreditCard,
  Minus,
  Plus,
  Search,
  SlidersHorizontal,
  Sparkles,
  Tag,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { money, toNumber } from '../lib/utils.js';
import { IconButton } from '../components/ui.jsx';

const paymentIcons = { UPI: Wallet, Cash: Banknote, Card: CreditCard };

function ProductTile({ product, onAdd }) {
  const soldOut = product.stock <= 0;
  return (
    <button
      className={`product-tile ${soldOut ? 'sold-out' : ''}`}
      onClick={() => onAdd(product)}
      disabled={soldOut}
      title={soldOut ? `${product.name} is out of stock` : `Add ${product.name} to the order`}
    >
      <span className={`product-image ${product.color}`}>
        <span>{product.emoji}</span>
        <small>{soldOut ? 'Sold out' : `${product.stock} left`}</small>
      </span>
      <span className="product-copy">
        <strong>{product.name}</strong>
        <small>{product.category}</small>
      </span>
      <span className="product-price">
        {money(product.price)} {soldOut ? <X size={15} /> : <Plus size={15} />}
      </span>
    </button>
  );
}

export default function SalePage({
  products,
  customers,
  settings,
  cart,
  setCart,
  selectedCustomerId,
  setSelectedCustomerId,
  onCheckout,
  onAddCustomer,
  showToast,
}) {
  const [category, setCategory] = useState('All items');
  const [search, setSearch] = useState('');
  const [inStockOnly, setInStockOnly] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState(settings.methods[0] || 'UPI');
  const [discountOpen, setDiscountOpen] = useState(false);
  const [discountType, setDiscountType] = useState('percent');
  const [discountValue, setDiscountValue] = useState('');

  const categoryOptions = useMemo(() => {
    const counts = products.reduce((map, product) => {
      map[product.category] = (map[product.category] || 0) + 1;
      return map;
    }, {});
    return [
      { name: 'All items', count: products.length },
      ...Object.keys(counts).sort().map((name) => ({ name, count: counts[name] })),
    ];
  }, [products]);

  const filtered = products.filter((product) => {
    const matchesCategory = category === 'All items' || product.category === category;
    const matchesSearch = product.name.toLowerCase().includes(search.toLowerCase());
    const matchesStock = !inStockOnly || product.stock > 0;
    return matchesCategory && matchesSearch && matchesStock;
  });

  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const rawDiscount = discountType === 'percent'
    ? Math.round(subtotal * (toNumber(discountValue) / 100))
    : Math.round(toNumber(discountValue));
  const discount = Math.min(Math.max(rawDiscount, 0), subtotal);
  const taxable = subtotal - discount;
  const tax = settings.taxEnabled ? Math.round(taxable * (Number(settings.taxRate) / 100)) : 0;
  const total = settings.roundTotals ? Math.round(taxable + tax) : taxable + tax;

  const addProduct = (product) => {
    if (product.stock <= 0) {
      showToast(`${product.name} is sold out. Restock it from the products page.`, 'info');
      return;
    }
    const existing = cart.find((item) => item.id === product.id);
    if (existing && existing.quantity >= product.stock) {
      showToast(`Only ${product.stock} ${product.name} left in stock.`, 'info');
      return;
    }
    setCart((items) => {
      const found = items.find((item) => item.id === product.id);
      return found
        ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item)
        : [...items, { ...product, quantity: 1 }];
    });
  };

  const changeQuantity = (id, amount) => {
    setCart((items) => {
      const product = products.find((item) => item.id === id);
      return items
        .map((item) => {
          if (item.id !== id) return item;
          const next = Math.min(item.quantity + amount, product?.stock ?? 99);
          return { ...item, quantity: next };
        })
        .filter((item) => item.quantity > 0);
    });
  };

  const clearDiscount = () => {
    setDiscountValue('');
    setDiscountOpen(false);
  };

  const handleCheckout = () => {
    onCheckout({
      cart,
      customerId: selectedCustomerId,
      paymentMethod,
      subtotal,
      discount,
      tax,
      total,
    });
    clearDiscount();
  };

  const customer = customers.find((item) => item.id === selectedCustomerId);
  const saleNumber = `${settings.invoicePrefix}-${settings.nextNumber}`;

  return (
    <div className="sale-page">
      <div className="sale-heading">
        <div>
          <span className="eyebrow">POINT OF SALE</span>
          <h1>New sale</h1>
          <p>Make someone’s day a little sweeter.</p>
        </div>
        <div className="sale-heading-meta">
          <span><i /> Register open</span>
          <span>Sale #{saleNumber}</span>
        </div>
      </div>

      <div className="pos-layout">
        <section className="pos-catalog">
          <div className="catalog-tools">
            <div className="catalog-search">
              <Search size={16} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Find a fresh favourite..."
                aria-label="Search products"
              />
            </div>
            <button
              className={`filter-button ${inStockOnly ? 'active' : ''}`}
              title={inStockOnly ? 'Show all items' : 'Show only items in stock'}
              onClick={() => setInStockOnly((value) => !value)}
            >
              <SlidersHorizontal size={16} />
            </button>
          </div>

          <div className="category-tabs">
            {categoryOptions.map((option) => (
              <button
                key={option.name}
                className={category === option.name ? 'selected' : ''}
                onClick={() => setCategory(option.name)}
              >
                {option.name} <span>{option.count}</span>
              </button>
            ))}
          </div>

          <div className="product-grid">
            {filtered.map((product) => (
              <ProductTile key={product.id} product={product} onAdd={addProduct} />
            ))}
            {filtered.length === 0 && (
              <div className="empty-products">No treats found. Try another search or category.</div>
            )}
          </div>

          <div className="catalog-hint"><Sparkles size={14} /> Tap a treat to add it to the order.</div>
        </section>

        <aside className="cart-panel">
          <div className="cart-title">
            <div>
              <h2>Current order</h2>
              <span>{cartCount} {cartCount === 1 ? 'item' : 'items'}</span>
            </div>
            <IconButton label="Clear order" onClick={() => setCart([])} disabled={cart.length === 0}>
              <X size={17} />
            </IconButton>
          </div>

          <label className="field-label" htmlFor="sale-customer">CUSTOMER</label>
          <div className="customer-select">
            <Users size={15} />
            <select
              id="sale-customer"
              value={selectedCustomerId}
              onChange={(event) => setSelectedCustomerId(event.target.value)}
            >
              <option value="walkin">Walk-in customer</option>
              {customers.map((person) => <option key={person.id} value={person.id}>{person.name}</option>)}
            </select>
            <ChevronDown size={14} />
          </div>

          <div className="cart-items">
            {cart.length === 0 ? (
              <div className="cart-empty">
                <span>🧺</span>
                <strong>Your basket is waiting</strong>
                <small>Add something delicious to get started.</small>
              </div>
            ) : cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <span className={`cart-item-image ${item.color}`}>{item.emoji}</span>
                <span className="cart-item-copy">
                  <strong>{item.name}</strong>
                  <small>{money(item.price)} each</small>
                </span>
                <div className="quantity-control">
                  <button aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}><Minus size={12} /></button>
                  <span>{item.quantity}</span>
                  <button aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}><Plus size={12} /></button>
                </div>
                <strong className="line-total">{money(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>

          <button className="add-customer" onClick={onAddCustomer}><Plus size={14} /> Add a customer</button>

          <div className="cart-summary">
            <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
            {settings.taxEnabled && (
              <div><span>GST <small>({settings.taxRate}%)</small></span><strong>{money(tax)}</strong></div>
            )}

            {discount > 0 ? (
              <div className="discount-line">
                <span><Tag size={13} /> Discount {discountType === 'percent' ? `(${discountValue || 0}%)` : ''}</span>
                <span>
                  <strong>− {money(discount)}</strong>
                  <button aria-label="Remove discount" onClick={clearDiscount}><X size={12} /></button>
                </span>
              </div>
            ) : (
              <button className="discount-toggle" onClick={() => setDiscountOpen((open) => !open)}>
                <span><Plus size={13} /> Add discount</span>
                <span>{discountOpen ? 'Close' : 'Add'}</span>
              </button>
            )}

            {discountOpen && discount === 0 && (
              <div className="discount-editor">
                <select value={discountType} onChange={(event) => setDiscountType(event.target.value)}>
                  <option value="percent">Percent</option>
                  <option value="flat">Flat ₹</option>
                </select>
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={discountValue}
                  onChange={(event) => setDiscountValue(event.target.value)}
                  placeholder={discountType === 'percent' ? '10' : '50'}
                  autoFocus
                />
                <button aria-label="Apply discount" onClick={() => setDiscountOpen(false)}><Check size={14} /></button>
              </div>
            )}

            <div className="cart-total"><span>Total due</span><strong>{money(total)}</strong></div>
          </div>

          <div className="payment-options">
            {settings.methods.map((method) => {
              const PayIcon = paymentIcons[method] || Wallet;
              return (
                <button
                  key={method}
                  className={paymentMethod === method ? 'chosen' : ''}
                  onClick={() => setPaymentMethod(method)}
                >
                  <PayIcon size={15} /> {method}
                </button>
              );
            })}
          </div>

          <button className="checkout-button" disabled={!cart.length || total <= 0} onClick={handleCheckout}>
            <span>Complete sale</span>
            <span>{money(total)} <ArrowRight size={16} /></span>
          </button>
          <p className="checkout-note"><Check size={12} /> A receipt will be ready to print</p>
          {customer && <p className="checkout-note customer-note">Saving this order to {customer.name}’s profile</p>}
        </aside>
      </div>
    </div>
  );
}
