import React, { useMemo, useState } from 'react';
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BarChart3,
  Bell,
  CalendarDays,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  Clock3,
  CreditCard,
  Download,
  Ellipsis,
  FileText,
  Filter,
  Home,
  Minus,
  Package,
  Plus,
  Printer,
  Search,
  Settings,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Users,
  Wallet,
  X,
} from 'lucide-react';

const products = [
  { id: 'p1', name: 'Butter Croissant', category: 'Pastries', price: 85, stock: 24, emoji: '🥐', color: 'peach' },
  { id: 'p2', name: 'Sourdough Loaf', category: 'Breads', price: 180, stock: 12, emoji: '🍞', color: 'wheat' },
  { id: 'p3', name: 'Chocolate Éclair', category: 'Pastries', price: 120, stock: 9, emoji: '🍫', color: 'cocoa' },
  { id: 'p4', name: 'Blueberry Muffin', category: 'Cakes', price: 95, stock: 18, emoji: '🧁', color: 'blueberry' },
  { id: 'p5', name: 'Cinnamon Roll', category: 'Pastries', price: 110, stock: 7, emoji: '🍥', color: 'cinnamon' },
  { id: 'p6', name: 'Classic Baguette', category: 'Breads', price: 75, stock: 16, emoji: '🥖', color: 'wheat' },
  { id: 'p7', name: 'Strawberry Cake', category: 'Cakes', price: 650, stock: 4, emoji: '🍰', color: 'strawberry' },
  { id: 'p8', name: 'Almond Biscotti', category: 'Cookies', price: 140, stock: 22, emoji: '🍪', color: 'cocoa' },
  { id: 'p9', name: 'Chocolate Chip Cookie', category: 'Cookies', price: 65, stock: 31, emoji: '🍪', color: 'cinnamon' },
  { id: 'p10', name: 'Chocolate Cake Slice', category: 'Cakes', price: 150, stock: 10, emoji: '🍰', color: 'cocoa' },
  { id: 'p11', name: 'Focaccia', category: 'Breads', price: 160, stock: 8, emoji: '🥯', color: 'wheat' },
  { id: 'p12', name: 'Lemon Tart', category: 'Pastries', price: 130, stock: 11, emoji: '🥧', color: 'peach' },
];

const customers = ['Walk-in customer', 'Aarav Mehta', 'Diya Shah', 'Kabir Patel', 'Meera Joshi'];
const categories = ['All items', 'Pastries', 'Breads', 'Cakes', 'Cookies'];
const initialInvoices = [
  { id: 'HB-1024', customer: 'Aarav Mehta', date: 'Today, 10:42 AM', amount: 540, status: 'Paid', method: 'UPI', items: 'Croissant, Sourdough Loaf, Éclair' },
  { id: 'HB-1023', customer: 'Walk-in customer', date: 'Today, 10:18 AM', amount: 275, status: 'Paid', method: 'Cash', items: 'Muffin, Cinnamon Roll' },
  { id: 'HB-1022', customer: 'Diya Shah', date: 'Today, 9:56 AM', amount: 800, status: 'Pending', method: 'Card', items: 'Strawberry Cake, Biscotti' },
  { id: 'HB-1021', customer: 'Kabir Patel', date: 'Today, 9:32 AM', amount: 365, status: 'Paid', method: 'UPI', items: 'Baguette, Croissant, Cookie' },
  { id: 'HB-1020', customer: 'Meera Joshi', date: 'Yesterday, 6:10 PM', amount: 650, status: 'Paid', method: 'Card', items: 'Strawberry Cake' },
];

const navItems = [
  { id: 'dashboard', label: 'Overview', icon: Home },
  { id: 'sale', label: 'New sale', icon: ShoppingBag, shortcut: 'F2' },
  { id: 'invoices', label: 'Invoices', icon: FileText, badge: '12' },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'customers', label: 'Customers', icon: Users },
];

const bottomNav = [
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

const money = (amount) => `₹${Number(amount).toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
const readInvoices = () => {
  try {
    const saved = window.localStorage.getItem('hunner-demo-invoices');
    return saved ? JSON.parse(saved) : initialInvoices;
  } catch {
    return initialInvoices;
  }
};

function IconButton({ label, children, onClick, className = '' }) {
  return <button aria-label={label} title={label} className={`icon-button ${className}`} onClick={onClick}>{children}</button>;
}

function Sidebar({ active, setActive }) {
  return (
    <aside className="sidebar">
      <a className="brand" href="#" onClick={(event) => { event.preventDefault(); setActive('dashboard'); }}>
        <span className="brand-mark"><img src="/hunner-logo.png" alt="Hunner Bakery logo" /></span>
        <span className="brand-copy"><strong>hunner</strong><small>BAKERY BILLING</small></span>
      </a>
      <div className="store-switcher">
        <span className="store-avatar">H</span>
        <span className="store-copy"><strong>Hunner Bakery</strong><small>Main store</small></span>
        <ChevronDown size={15} />
      </div>
      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        {navItems.map(({ id, label, icon: Icon, shortcut, badge }) => (
          <button key={id} className={`nav-item ${active === id ? 'active' : ''}`} onClick={() => setActive(id)}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
            {shortcut && <kbd>{shortcut}</kbd>}
            {badge && <small className="nav-badge">{badge}</small>}
          </button>
        ))}
      </nav>
      <div className="nav-label nav-label-lower">MANAGE</div>
      <nav className="nav-list">
        {bottomNav.map(({ id, label, icon: Icon }) => (
          <button key={id} className={`nav-item ${active === id ? 'active' : ''}`} onClick={() => setActive(id)}>
            <Icon size={18} strokeWidth={1.8} /><span>{label}</span>
          </button>
        ))}
      </nav>
      <div className="sidebar-spacer" />
      <div className="upgrade-card">
        <span className="upgrade-icon"><Sparkles size={16} /></span>
        <strong>Freshly baked<br />for your business.</strong>
        <p>Everything you need to keep the good stuff moving.</p>
        <button onClick={() => setActive('settings')}>Explore features <ArrowRight size={14} /></button>
        <span className="upgrade-decoration">✳</span>
      </div>
      <button className="profile-button">
        <span className="profile-avatar">RK</span>
        <span className="profile-copy"><strong>Riya Kapoor</strong><small>Store owner</small></span>
        <Ellipsis size={18} />
      </button>
    </aside>
  );
}

function Header({ pageTitle, setActive, query, setQuery, showToast }) {
  const date = new Intl.DateTimeFormat('en-IN', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }).format(new Date());
  return (
    <header className="topbar">
      <div className="breadcrumb"><span>Hunner Bakery</span><ChevronRight size={14} /><strong>{pageTitle}</strong></div>
      <div className="topbar-actions">
        <div className="date-chip"><CalendarDays size={15} /><span>{date}</span></div>
        <div className="search-wrap"><Search size={16} /><input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search anything..." aria-label="Search" /><kbd>⌘ K</kbd></div>
        <span className="sync-status"><i /> All changes saved</span>
        <IconButton label="Help" onClick={() => showToast('Need a hand? Your help center is coming soon.')}><CircleHelp size={18} /></IconButton>
        <button className="notification-button" aria-label="Notifications" onClick={() => showToast('You’re all caught up!')}><Bell size={18} /><i /></button>
        <span className="top-avatar">RK</span>
      </div>
    </header>
  );
}

function PageHeading({ eyebrow, title, description, action, onAction, actionIcon: ActionIcon = Plus }) {
  return (
    <div className="page-heading">
      <div><span className="eyebrow">{eyebrow}</span><h1>{title}</h1><p>{description}</p></div>
      {action && <button className="button button-dark" onClick={onAction}><ActionIcon size={16} />{action}</button>}
    </div>
  );
}

function StatCard({ label, value, delta, icon: Icon, tone = 'green', subline }) {
  const positive = delta?.startsWith('+');
  return (
    <article className="stat-card">
      <div className={`stat-icon ${tone}`}><Icon size={18} strokeWidth={1.9} /></div>
      <div className="stat-label">{label}<button className="tiny-info" title={subline}>i</button></div>
      <strong className="stat-value">{value}</strong>
      <div className="stat-footer"><span className={`change ${positive ? 'up' : 'down'}`}>{positive ? <ArrowUpRight size={13} /> : <ArrowDownRight size={13} />}{delta}</span><span>{subline}</span></div>
    </article>
  );
}

function SalesChart() {
  const bars = [40, 58, 46, 67, 55, 80, 48, 62, 72, 53, 89, 61, 43, 74, 58, 93, 65, 77, 50, 69, 84, 55, 72, 96, 64, 81, 57, 75];
  return (
    <div className="chart-area">
      <div className="chart-grid"><span>₹15k</span><span>₹10k</span><span>₹5k</span><span>₹0</span></div>
      <div className="bar-chart" aria-label="Sales chart for the last 28 days">
        {bars.map((height, index) => <div key={index} className={`chart-bar ${index === 23 ? 'highlight' : ''}`} style={{ height: `${height}%` }} title={`${money(height * 150)} in sales`} />)}
      </div>
      <div className="chart-dates"><span>1 Nov</span><span>7 Nov</span><span>14 Nov</span><span>21 Nov</span><span>28 Nov</span></div>
    </div>
  );
}

function InvoiceTable({ invoices, onOpen, compact = false }) {
  return (
    <div className={`table-scroll ${compact ? 'compact-table' : ''}`}>
      <table className="data-table">
        <thead><tr><th>INVOICE</th><th>CUSTOMER</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th><th aria-label="Actions" /></tr></thead>
        <tbody>
          {invoices.map((invoice) => (
            <tr key={invoice.id} onClick={() => onOpen(invoice)} className="clickable-row">
              <td><span className="invoice-id">{invoice.id}</span></td>
              <td><div className="customer-cell"><span className="customer-avatar">{invoice.customer === 'Walk-in customer' ? 'W' : invoice.customer.split(' ').map((part) => part[0]).join('')}</span><span>{invoice.customer}</span></div></td>
              <td className="muted-cell">{invoice.date}</td>
              <td className="amount-cell">{money(invoice.amount)}</td>
              <td><span className={`status-pill ${invoice.status.toLowerCase()}`}><i />{invoice.status}</span></td>
              <td><IconButton label={`Open ${invoice.id}`} onClick={(event) => { event.stopPropagation(); onOpen(invoice); }}><Ellipsis size={17} /></IconButton></td>
            </tr>
          ))}
          {invoices.length === 0 && <tr><td className="empty-row" colSpan="6">No invoices found. Try adjusting your search.</td></tr>}
        </tbody>
      </table>
    </div>
  );
}

function Dashboard({ invoices, setActive, onOpenInvoice }) {
  const todayCount = invoices.filter((invoice) => invoice.date.startsWith('Today')).length + 18;
  return (
    <>
      <PageHeading eyebrow="SUNDAY, DECEMBER 6" title="Good morning, Riya ☀️" description="Here’s what’s happening at your bakery today." action="New sale" onAction={() => setActive('sale')} actionIcon={Plus} />
      <div className="stats-grid">
        <StatCard label="Today's sales" value="₹18,420" delta="+12.8%" icon={Banknote} subline="vs. yesterday" />
        <StatCard label="Orders today" value={String(todayCount).padStart(2, '0')} delta="+8.2%" icon={ShoppingBag} tone="orange" subline="vs. yesterday" />
        <StatCard label="Average order" value="₹486" delta="+4.6%" icon={Wallet} tone="blue" subline="vs. last week" />
        <StatCard label="Pending payments" value="₹2,450" delta="2 invoices" icon={Clock3} tone="purple" subline="needs attention" />
      </div>
      <div className="dashboard-grid">
        <section className="panel sales-panel">
          <div className="panel-heading">
            <div><h2>Sales overview</h2><p>A little look at your sweet success.</p></div>
            <button className="select-button">Last 28 days <ChevronDown size={14} /></button>
          </div>
          <div className="sales-total"><strong>₹4,82,650</strong><span className="change up"><ArrowUpRight size={14} /> 16.4%</span><small>compared to last month</small></div>
          <SalesChart />
        </section>
        <section className="panel bestsellers-panel">
          <div className="panel-heading"><div><h2>Best sellers</h2><p>Your customers’ favourites.</p></div><button className="text-button" onClick={() => setActive('products')}>View all <ArrowRight size={14} /></button></div>
          <div className="bestseller-list">
            {[products[0], products[1], products[6], products[3]].map((product, index) => (
              <div className="bestseller-row" key={product.id}>
                <span className={`mini-product ${product.color}`}>{product.emoji}</span>
                <span className="bestseller-name"><strong>{product.name}</strong><small>{[86, 64, 42, 38][index]} sold this month</small></span>
                <span className="bestseller-amount">{money([7310, 11520, 27300, 3610][index])}</span>
              </div>
            ))}
          </div>
          <div className="bestsellers-note"><Sparkles size={14} /> Croissants are having a moment!</div>
        </section>
      </div>
      <section className="panel recent-panel">
        <div className="panel-heading"><div><h2>Recent invoices</h2><p>Keep an eye on your latest orders.</p></div><button className="text-button" onClick={() => setActive('invoices')}>See all invoices <ArrowRight size={14} /></button></div>
        <InvoiceTable invoices={invoices.slice(0, 4)} onOpen={onOpenInvoice} compact />
      </section>
      <div className="dashboard-bottom">
        <div className="tip-card"><span className="tip-sparkle">✳</span><div><strong>Good things take time (and butter).</strong><p>Your busiest hour is 9–10 AM. Make sure your display is stocked before the morning rush.</p></div><button aria-label="Dismiss tip"><X size={15} /></button></div>
        <button className="inventory-alert" onClick={() => setActive('products')}><span className="alert-icon"><Package size={17} /></span><span><strong>4 items running low</strong><small>Restock before they’re gone</small></span><ChevronRight size={16} /></button>
      </div>
    </>
  );
}

function ProductTile({ product, addProduct }) {
  return (
    <button className="product-tile" onClick={() => addProduct(product)}>
      <span className={`product-image ${product.color}`}><span>{product.emoji}</span><small>{product.stock} left</small></span>
      <span className="product-copy"><strong>{product.name}</strong><small>{product.category}</small></span>
      <span className="product-price">{money(product.price)} <Plus size={15} /></span>
    </button>
  );
}

function SalePage({ cart, setCart, onCheckout, showToast }) {
  const [category, setCategory] = useState('All items');
  const [search, setSearch] = useState('');
  const [customer, setCustomer] = useState(customers[0]);
  const [paymentMethod, setPaymentMethod] = useState('UPI');
  const [saleNumber] = useState(() => 1025 + Math.floor(Math.random() * 2));
  const filtered = products.filter((product) => (category === 'All items' || product.category === category) && product.name.toLowerCase().includes(search.toLowerCase()));
  const subtotal = cart.reduce((total, item) => total + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.05);
  const total = subtotal + tax;
  const addProduct = (product) => {
    setCart((items) => {
      const exists = items.find((item) => item.id === product.id);
      return exists ? items.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...items, { ...product, quantity: 1 }];
    });
  };
  const changeQuantity = (id, amount) => setCart((items) => items.map((item) => item.id === id ? { ...item, quantity: item.quantity + amount } : item).filter((item) => item.quantity > 0));
  return (
    <div className="sale-page">
      <div className="sale-heading">
        <div><span className="eyebrow">POINT OF SALE</span><h1>New sale</h1><p>Make someone’s day a little sweeter.</p></div>
        <div className="sale-heading-meta"><span><i /> Register open</span><span>Sale #HB-{saleNumber}</span></div>
      </div>
      <div className="pos-layout">
        <section className="pos-catalog">
          <div className="catalog-tools"><div className="catalog-search"><Search size={16} /><input value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Find a fresh favourite..." /></div><button className="filter-button" onClick={() => showToast('All products are shown by availability.')}><SlidersHorizontal size={16} /></button></div>
          <div className="category-tabs">{categories.map((item) => <button key={item} className={category === item ? 'selected' : ''} onClick={() => setCategory(item)}>{item}</button>)}</div>
          <div className="product-grid">
            {filtered.map((product) => <ProductTile key={product.id} product={product} addProduct={addProduct} />)}
            {filtered.length === 0 && <div className="empty-products">No treats found. Try another search.</div>}
          </div>
          <div className="catalog-hint"><Sparkles size={14} /> Tap a treat to add it to the order.</div>
        </section>
        <aside className="cart-panel">
          <div className="cart-title"><div><h2>Current order</h2><span>{cart.reduce((sum, item) => sum + item.quantity, 0)} items</span></div><IconButton label="Clear order" onClick={() => setCart([])}><X size={17} /></IconButton></div>
          <label className="field-label" htmlFor="sale-customer">CUSTOMER</label>
          <div className="customer-select"><Users size={15} /><select id="sale-customer" value={customer} onChange={(event) => setCustomer(event.target.value)}>{customers.map((name) => <option key={name}>{name}</option>)}</select><ChevronDown size={14} /></div>
          <div className="cart-items">
            {cart.length === 0 ? <div className="cart-empty"><span>🧺</span><strong>Your basket is waiting</strong><small>Add something delicious to get started.</small></div> : cart.map((item) => (
              <div className="cart-item" key={item.id}>
                <span className={`cart-item-image ${item.color}`}>{item.emoji}</span>
                <span className="cart-item-copy"><strong>{item.name}</strong><small>{money(item.price)} each</small></span>
                <div className="quantity-control"><button aria-label={`Remove one ${item.name}`} onClick={() => changeQuantity(item.id, -1)}><Minus size={12} /></button><span>{item.quantity}</span><button aria-label={`Add one ${item.name}`} onClick={() => changeQuantity(item.id, 1)}><Plus size={12} /></button></div>
                <strong className="line-total">{money(item.price * item.quantity)}</strong>
              </div>
            ))}
          </div>
          <button className="add-customer" onClick={() => showToast('Customer management is ready for the next build step.')}><Plus size={14} /> Add a customer</button>
          <div className="cart-summary">
            <div><span>Subtotal</span><strong>{money(subtotal)}</strong></div>
            <div><span>GST <small>(5%)</small></span><strong>{money(tax)}</strong></div>
            <button onClick={() => showToast('Discounts can be configured in the next build step.')}><span><Plus size={13} /> Add discount</span><span>Add</span></button>
            <div className="cart-total"><span>Total due</span><strong>{money(total)}</strong></div>
          </div>
          <div className="payment-options">
            {['UPI', 'Cash', 'Card'].map((method) => {
              const PayIcon = method === 'UPI' ? Wallet : method === 'Cash' ? Banknote : CreditCard;
              return <button key={method} className={paymentMethod === method ? 'chosen' : ''} onClick={() => setPaymentMethod(method)}><PayIcon size={15} />{method}</button>;
            })}
          </div>
          <button className="checkout-button" disabled={!cart.length} onClick={() => onCheckout({ cart, customer, paymentMethod, subtotal, tax, total })}><span>Complete sale</span><span>{money(total)} <ArrowRight size={16} /></span></button>
          <p className="checkout-note"><Check size={12} /> A receipt will be ready to print</p>
        </aside>
      </div>
    </div>
  );
}

function InvoicesPage({ invoices, onOpenInvoice, setActive, query, showToast }) {
  const [filter, setFilter] = useState('All invoices');
  const filtered = invoices.filter((invoice) => (filter === 'All invoices' || invoice.status === filter) && `${invoice.id} ${invoice.customer}`.toLowerCase().includes(query.toLowerCase()));
  const exportCsv = () => {
    const rows = [['Invoice', 'Customer', 'Date', 'Amount', 'Status', 'Payment'], ...filtered.map((invoice) => [invoice.id, invoice.customer, invoice.date, invoice.amount, invoice.status, invoice.method])];
    const csv = rows.map((row) => row.map((field) => `"${String(field).replaceAll('"', '""')}"`).join(',')).join('\n');
    const link = document.createElement('a');
    link.href = URL.createObjectURL(new Blob([csv], { type: 'text/csv' }));
    link.download = 'hunner-invoices.csv';
    link.click();
    URL.revokeObjectURL(link.href);
    showToast('Your invoice list has been exported.');
  };
  return (
    <>
      <PageHeading eyebrow="YOUR PAPER TRAIL, WITHOUT THE PAPER" title="Invoices" description="Every order, neatly tucked away in one place." action="New invoice" onAction={() => setActive('sale')} />
      <div className="invoice-summary-row"><div className="invoice-mini-stat"><span>Total this month</span><strong>₹4,82,650</strong><small><ArrowUpRight size={13} /> 16.4% vs. last month</small></div><div className="invoice-mini-stat"><span>Invoices created</span><strong>{invoices.length + 127}</strong><small>Across this month</small></div><div className="invoice-mini-stat"><span>Awaiting payment</span><strong>{money(invoices.filter((invoice) => invoice.status === 'Pending').reduce((sum, invoice) => sum + invoice.amount, 0))}</strong><small>Across {invoices.filter((invoice) => invoice.status === 'Pending').length} invoices</small></div><div className="invoice-mini-stat"><span>Paid on time</span><strong>98.6%</strong><small>Looking good <span>✦</span></small></div></div>
      <section className="panel invoice-list-panel">
        <div className="panel-heading invoice-list-heading"><div><h2>All invoices</h2><p>{filtered.length} showing · Updated just now</p></div><div className="list-actions"><div className="filter-select"><Filter size={14} /><select value={filter} onChange={(event) => setFilter(event.target.value)}><option>All invoices</option><option>Paid</option><option>Pending</option></select><ChevronDown size={13} /></div><button className="button button-light" onClick={exportCsv}><Download size={15} /> Export</button></div></div>
        <InvoiceTable invoices={filtered} onOpen={onOpenInvoice} />
        <div className="table-pagination"><span>Showing <strong>{filtered.length ? 1 : 0}–{filtered.length}</strong> of <strong>{filtered.length}</strong> invoices</span><div><button disabled><ChevronLeft size={15} /></button><button className="current">1</button><button disabled><ChevronRight size={15} /></button></div></div>
      </section>
    </>
  );
}

function ProductsPage({ query, showToast }) {
  const filtered = products.filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHeading eyebrow="THE GOOD STUFF" title="Products" description="A little inventory of all your freshly made favourites." action="Add product" onAction={() => showToast('Product management is coming in the next build step.')} />
      <div className="product-summary"><div><strong>{products.length}</strong><span>products listed</span></div><div><strong>4</strong><span>low stock alerts</span></div><button onClick={() => showToast('Inventory settings are coming in the next build step.')}><Filter size={15} /> Filter products</button></div>
      <div className="inventory-grid">{filtered.map((product) => <article className="inventory-card" key={product.id}><span className={`inventory-image ${product.color}`}>{product.emoji}</span><div className="inventory-info"><span>{product.category}</span><h3>{product.name}</h3><div><strong>{money(product.price)}</strong><small className={product.stock < 8 ? 'low-stock' : ''}>{product.stock < 8 ? 'Low stock' : `${product.stock} in stock`}</small></div></div><IconButton label={`Options for ${product.name}`} onClick={() => showToast(`${product.name} options`)}><Ellipsis size={18} /></IconButton></article>)}</div>
    </>
  );
}

function CustomersPage({ query, showToast }) {
  const people = [
    { name: 'Aarav Mehta', email: 'aarav.mehta@email.com', orders: 24, spent: 14280, initials: 'AM', color: 'peach' },
    { name: 'Diya Shah', email: 'diya.shah@email.com', orders: 18, spent: 11650, initials: 'DS', color: 'purple' },
    { name: 'Kabir Patel', email: 'kabir.patel@email.com', orders: 13, spent: 8740, initials: 'KP', color: 'blue' },
    { name: 'Meera Joshi', email: 'meera.joshi@email.com', orders: 11, spent: 7280, initials: 'MJ', color: 'green' },
    { name: 'Anaya Desai', email: 'anaya.desai@email.com', orders: 8, spent: 5910, initials: 'AD', color: 'orange' },
  ].filter((person) => `${person.name} ${person.email}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <>
      <PageHeading eyebrow="YOUR REGULARS & NEW FACES" title="Customers" description="The people who make every bake worth it." action="Add customer" onAction={() => showToast('Customer management is coming in the next build step.')} />
      <div className="stats-grid customer-stats"><StatCard label="Total customers" value="284" delta="+18 this month" icon={Users} subline="and counting" /><StatCard label="Returning customers" value="68%" delta="+5.2%" icon={ShoppingBag} tone="orange" subline="vs. last month" /><StatCard label="Lifetime value" value="₹2,840" delta="+8.1%" icon={Wallet} tone="blue" subline="average per customer" /></div>
      <section className="panel customer-list-panel"><div className="panel-heading"><div><h2>Your lovely regulars</h2><p>{people.length} customers shown</p></div><button className="button button-light" onClick={() => showToast('Customer export is coming soon.')}><Download size={15} /> Export list</button></div><div className="table-scroll"><table className="data-table"><thead><tr><th>CUSTOMER</th><th>ORDERS</th><th>TOTAL SPENT</th><th>LAST VISIT</th><th /></tr></thead><tbody>{people.map((person, index) => <tr key={person.email}><td><div className="customer-detail"><span className={`customer-large-avatar ${person.color}`}>{person.initials}</span><span><strong>{person.name}</strong><small>{person.email}</small></span></div></td><td>{person.orders} orders</td><td className="amount-cell">{money(person.spent)}</td><td className="muted-cell">{['Today', 'Yesterday', 'Dec 4, 2026', 'Dec 3, 2026', 'Dec 1, 2026'][index]}</td><td><IconButton label={`More about ${person.name}`} onClick={() => showToast(`${person.name}’s profile`)}><Ellipsis size={17} /></IconButton></td></tr>)}</tbody></table></div></section>
    </>
  );
}

function ReportsPage({ showToast }) {
  const reportCards = [
    { icon: BarChart3, title: 'Sales report', description: 'Your daily, weekly and monthly sales at a glance.', tag: 'UPDATED TODAY', color: 'green' },
    { icon: Package, title: 'Product performance', description: 'See what’s flying off the shelves and what’s not.', tag: '12 PRODUCTS', color: 'orange' },
    { icon: Users, title: 'Customer insights', description: 'A closer look at your regulars and new faces.', tag: '284 CUSTOMERS', color: 'blue' },
    { icon: Wallet, title: 'Payments summary', description: 'Every rupee in, whether cash, card or UPI.', tag: 'THIS MONTH', color: 'purple' },
  ];
  return (
    <>
      <PageHeading eyebrow="NUMBERS WITH A LITTLE CONTEXT" title="Reports" description="A fresh perspective on how your bakery is doing." action="Export report" onAction={() => showToast('Choose a report to export.')} actionIcon={Download} />
      <div className="report-feature"><div><span className="eyebrow">NOVEMBER 2026</span><h2>Your best month yet. <span>✳</span></h2><p>Sales are up 16.4% compared to October. Your regulars are loving the new pastry menu.</p><button className="button button-light" onClick={() => showToast('Your monthly report is being prepared.')}><Download size={15} /> Download monthly report</button></div><div className="report-feature-art"><span>₹</span><i>✳</i><b>↑</b></div></div>
      <div className="report-grid">{reportCards.map(({ icon: Icon, title, description, tag, color }) => <button className="report-card" key={title} onClick={() => showToast(`${title} is being prepared.`)}><span className={`report-icon ${color}`}><Icon size={19} /></span><span className="report-tag">{tag}</span><strong>{title}</strong><small>{description}</small><span className="report-link">View report <ArrowRight size={14} /></span></button>)}</div>
    </>
  );
}

function SettingsPage({ showToast }) {
  return (
    <>
      <PageHeading eyebrow="MAKE IT YOURS" title="Settings" description="The little details that keep your bakery running smoothly." />
      <div className="settings-layout"><nav className="settings-nav">{['Business profile', 'Invoice settings', 'Tax & payments', 'Team & access', 'Notifications'].map((item, index) => <button key={item} className={index === 0 ? 'active' : ''} onClick={() => index && showToast(`${item} settings are coming soon.`)}>{item}<ChevronRight size={15} /></button>)}</nav><section className="panel settings-panel"><div className="panel-heading"><div><h2>Business profile</h2><p>How customers see your bakery on their invoices.</p></div>      <span className="settings-logo"><img src="/hunner-logo.png" alt="Hunner Bakery logo" /></span></div><div className="settings-form"><label>Business name<input defaultValue="Hunner Bakery" /></label><label>Business email<input defaultValue="hello@hunnerbakery.com" /></label><label>Phone number<input defaultValue="+91 98765 43210" /></label><label>Address<input defaultValue="12, Garden Road, Ahmedabad, Gujarat" /></label><label>GSTIN<input defaultValue="24AABCU9603R1ZM" /></label><label>Currency<div className="currency-field"><span>₹</span><input defaultValue="Indian Rupee (INR)" /><ChevronDown size={14} /></div></label></div><div className="settings-footer"><span>Changes are saved on this device for the demo.</span><button className="button button-dark" onClick={() => showToast('Your business profile has been saved.')}><Check size={15} /> Save changes</button></div></section></div>
    </>
  );
}

function InvoiceModal({ invoice, onClose }) {
  if (!invoice) return null;
  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section className="invoice-modal" aria-label="Invoice details">
        <div className="modal-actions"><span className="modal-eyebrow">INVOICE PREVIEW</span><div><IconButton label="Print invoice" onClick={() => window.print()}><Printer size={17} /></IconButton><IconButton label="Close" onClick={onClose}><X size={18} /></IconButton></div></div>
        <div className="print-invoice">
          <div className="receipt-brand"><span className="brand-mark"><img src="/hunner-logo.png" alt="Hunner Bakery logo" /></span><div><strong>hunner</strong><small>BAKERY STUDIO</small></div></div>
          <p className="receipt-address">12, Garden Road, Ahmedabad, Gujarat<br />hello@hunnerbakery.com · +91 98765 43210</p>
          <div className="receipt-divider" />
          <div className="receipt-meta"><span><small>INVOICE</small><strong>{invoice.id}</strong></span><span><small>DATE</small><strong>{invoice.date}</strong></span></div>
          <div className="receipt-customer"><small>BILLED TO</small><strong>{invoice.customer}</strong></div>
          <div className="receipt-items"><div><span>Items</span><span>Amount</span></div><p>{invoice.items || 'Bakery order'}<strong>{money(invoice.subtotal ?? Math.round(invoice.amount * 100 / 105))}</strong></p><p>GST (included)<strong>{money(invoice.taxAmount ?? invoice.amount - Math.round(invoice.amount * 100 / 105))}</strong></p></div>
          <div className="receipt-total"><span>Total paid</span><strong>{money(invoice.amount)}</strong></div>
          <div className="receipt-paid"><Check size={13} /> PAID VIA {invoice.method || 'UPI'}</div>
          <p className="receipt-thanks">Thank you for choosing Hunner Bakery.<br />Baked with love, just for you. ♡</p>
        </div>
        <div className="modal-footer"><span><span className={`status-pill ${invoice.status.toLowerCase()}`}><i />{invoice.status}</span> <small> · {invoice.method || 'UPI'}</small></span><button className="button button-dark" onClick={() => window.print()}><Printer size={15} /> Print invoice</button></div>
      </section>
    </div>
  );
}

function Toast({ message, onClose }) {
  if (!message) return null;
  return <div className="toast"><span><Check size={15} /></span>{message}<button aria-label="Dismiss" onClick={onClose}><X size={15} /></button></div>;
}

export default function App() {
  const [active, setActive] = useState('dashboard');
  const [invoices, setInvoices] = useState(readInvoices);
  const [cart, setCart] = useState([]);
  const [query, setQuery] = useState('');
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [toast, setToast] = useState('');
  const showToast = (message) => {
    setToast(message);
    window.clearTimeout(window.hunnerToastTimeout);
    window.hunnerToastTimeout = window.setTimeout(() => setToast(''), 3000);
  };
  const activeTitle = useMemo(() => ({
    dashboard: 'Overview', sale: 'New sale', invoices: 'Invoices', products: 'Products', customers: 'Customers', reports: 'Reports', settings: 'Settings',
  }[active] || 'Overview'), [active]);

  const completeSale = ({ cart: saleItems, customer, paymentMethod, subtotal, tax, total }) => {
    const invoice = {
      id: `HB-${String(1025 + invoices.length - initialInvoices.length).padStart(4, '0')}`,
      customer,
      date: `Today, ${new Intl.DateTimeFormat('en-IN', { hour: 'numeric', minute: '2-digit' }).format(new Date())}`,
      amount: total,
      status: 'Paid',
      method: paymentMethod,
      items: saleItems.map((item) => `${item.name}${item.quantity > 1 ? ` × ${item.quantity}` : ''}`).join(', '),
      subtotal,
      taxAmount: tax,
    };
    const updated = [invoice, ...invoices];
    setInvoices(updated);
    window.localStorage.setItem('hunner-demo-invoices', JSON.stringify(updated));
    setCart([]);
    setSelectedInvoice(invoice);
    showToast('Sale complete! Your invoice is ready.');
  };

  return (
    <div className="app-shell">
      <Sidebar active={active} setActive={setActive} />
      <div className="app-main">
        <Header pageTitle={activeTitle} setActive={setActive} query={query} setQuery={setQuery} showToast={showToast} />
        <main className={`main-content ${active === 'sale' ? 'main-content-sale' : ''}`}>
          {active === 'dashboard' && <Dashboard invoices={invoices} setActive={setActive} onOpenInvoice={setSelectedInvoice} />}
          {active === 'sale' && <SalePage cart={cart} setCart={setCart} onCheckout={completeSale} showToast={showToast} />}
          {active === 'invoices' && <InvoicesPage invoices={invoices} onOpenInvoice={setSelectedInvoice} setActive={setActive} query={query} showToast={showToast} />}
          {active === 'products' && <ProductsPage query={query} showToast={showToast} />}
          {active === 'customers' && <CustomersPage query={query} showToast={showToast} />}
          {active === 'reports' && <ReportsPage showToast={showToast} />}
          {active === 'settings' && <SettingsPage showToast={showToast} />}
        </main>
        <footer className="app-footer"><span>© 2026 Hunner Bakery</span><span>Made with a little extra butter <b>♡</b></span><button onClick={() => showToast('Help center coming soon.')}><CircleHelp size={14} /> Help & support</button></footer>
      </div>
      <InvoiceModal invoice={selectedInvoice} onClose={() => setSelectedInvoice(null)} />
      <Toast message={toast} onClose={() => setToast('')} />
    </div>
  );
}
