import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Bell,
  CalendarDays,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  Clock3,
  ExternalLink,
  FileText,
  Home,
  Package,
  Search,
  Settings,
  ShoppingBag,
  Sparkles,
  Users,
} from 'lucide-react';
import { formatDateTime, initials, money } from '../lib/utils.js';
import { WIXFOX, wixfoxWhatsAppUrl } from '../lib/brand.js';
import { useClickOutside } from '../hooks/useClickOutside.js';
import { IconButton } from './ui.jsx';
import { WixfoxMark } from './WixfoxMark.jsx';

export const workspaceNav = [
  { id: 'dashboard', label: 'Overview', icon: Home },
  { id: 'sale', label: 'New sale', icon: ShoppingBag, shortcut: 'F2' },
  { id: 'invoices', label: 'Invoices', icon: FileText },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'customers', label: 'Customers', icon: Users },
];

export const manageNav = [
  { id: 'reports', label: 'Reports', icon: BarChart3 },
  { id: 'settings', label: 'Settings', icon: Settings },
];

export function Sidebar({ active, onNavigate, settings, invoices, products, onOpenHelp }) {
  const pendingCount = invoices.filter((invoice) => invoice.status === 'Pending').length;
  const lowStockCount = products.filter(
    (product) => product.stock > 0 && product.stock <= (product.lowStock ?? settings.lowStockThreshold),
  ).length;

  const renderNav = (item) => {
    const { id, label, icon: Icon, shortcut } = item;
    const badge = id === 'invoices' && pendingCount ? pendingCount : id === 'products' && lowStockCount ? lowStockCount : null;
    return (
      <button
        key={id}
        className={`nav-item ${active === id ? 'active' : ''}`}
        onClick={() => onNavigate(id)}
      >
        <Icon size={18} strokeWidth={1.8} />
        <span>{label}</span>
        {shortcut && <kbd>{shortcut}</kbd>}
        {badge && <small className={`nav-badge ${id === 'products' ? 'warn' : ''}`}>{badge}</small>}
      </button>
    );
  };

  return (
    <aside className="sidebar">
      <a
        className="brand"
        href="#"
        onClick={(event) => {
          event.preventDefault();
          onNavigate('dashboard');
        }}
      >
        <span className="brand-mark"><img src={`${import.meta.env.BASE_URL}hunner-logo.png`} alt="Hunner Bakery logo" /></span>
        <span className="brand-copy">
          <strong>hunner</strong>
          <small>{settings.tagline}</small>
        </span>
      </a>

      <div className="store-switcher">
        <span className="store-avatar">H</span>
        <span className="store-copy">
          <strong>{settings.businessName}</strong>
          <small>Main store · Open</small>
        </span>
        <ChevronDown size={15} />
      </div>

      <div className="nav-label">WORKSPACE</div>
      <nav className="nav-list" aria-label="Main navigation">
        {workspaceNav.map(renderNav)}
      </nav>

      <div className="nav-label nav-label-lower">MANAGE</div>
      <nav className="nav-list" aria-label="Management navigation">
        {manageNav.map(renderNav)}
      </nav>

      <div className="sidebar-spacer" />

      <div className="upgrade-card">
        <span className="upgrade-icon"><Sparkles size={16} /></span>
        <strong>Freshly baked<br />for your business.</strong>
        <p>Sales, stock and regulars — all in one warm little workspace.</p>
        <button onClick={() => onNavigate('reports')}>Explore reports <ArrowRight size={14} /></button>
        <span className="upgrade-decoration">✳</span>
      </div>

      <div className="sidebar-help-row">
        <button onClick={onOpenHelp}><CircleHelp size={15} /> Help & shortcuts</button>
      </div>

      <a
        className="tech-partner-card"
        href={wixfoxWhatsAppUrl('sidebar')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Built by WixFox Digital Solutions — book a free demo on WhatsApp"
      >
        <span className="tech-partner-heading">
          <span><Sparkles size={13} /> BUILT BY WIXFOX</span>
          <ExternalLink size={14} aria-hidden="true" />
        </span>
        <span className="tech-partner-content">
          <span className="tech-partner-logo" aria-hidden="true"><WixfoxMark size={26} /></span>
          <span className="tech-partner-copy">
            <strong>{WIXFOX.name}</strong>
            <small>Get a billing app like this →</small>
          </span>
        </span>
      </a>
    </aside>
  );
}

function SearchResults({ query, invoices, customers, products, onPick }) {
  const normalized = query.trim().toLowerCase();
  if (!normalized) return null;

  const invoiceHits = invoices
    .filter((invoice) => `${invoice.id} ${invoice.customerName}`.toLowerCase().includes(normalized))
    .slice(0, 3);
  const customerHits = customers
    .filter((customer) => `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(normalized))
    .slice(0, 3);
  const productHits = products
    .filter((product) => `${product.name} ${product.category}`.toLowerCase().includes(normalized))
    .slice(0, 3);
  const pageHits = [...workspaceNav, ...manageNav]
    .filter((page) => page.label.toLowerCase().includes(normalized))
    .slice(0, 3);

  const total = invoiceHits.length + customerHits.length + productHits.length + pageHits.length;

  if (!total) {
    return (
      <div className="search-results">
        <div className="search-empty">
          <span>🔍</span>
          <strong>No matches for “{query}”</strong>
          <small>Try an invoice number, customer, product or page name.</small>
        </div>
      </div>
    );
  }

  return (
    <div className="search-results">
      {invoiceHits.length > 0 && (
        <div className="search-group">
          <span className="search-group-label">INVOICES</span>
          {invoiceHits.map((invoice) => (
            <button key={invoice.id} onClick={() => onPick({ type: 'invoice', item: invoice })}>
              <span className="search-result-icon green"><FileText size={15} /></span>
              <span className="search-result-copy">
                <strong>{invoice.id} · {money(invoice.total)}</strong>
                <small>{invoice.customerName} · {formatDateTime(invoice.date)}</small>
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
      )}
      {customerHits.length > 0 && (
        <div className="search-group">
          <span className="search-group-label">CUSTOMERS</span>
          {customerHits.map((customer) => (
            <button key={customer.id} onClick={() => onPick({ type: 'customer', item: customer })}>
              <span className="search-result-icon peach">{initials(customer.name)}</span>
              <span className="search-result-copy">
                <strong>{customer.name}</strong>
                <small>{customer.email}</small>
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
      )}
      {productHits.length > 0 && (
        <div className="search-group">
          <span className="search-group-label">PRODUCTS</span>
          {productHits.map((product) => (
            <button key={product.id} onClick={() => onPick({ type: 'product', item: product })}>
              <span className={`search-result-icon emoji ${product.color}`}>{product.emoji}</span>
              <span className="search-result-copy">
                <strong>{product.name}</strong>
                <small>{product.category} · {money(product.price)} · {product.stock} in stock</small>
              </span>
              <ChevronRight size={14} />
            </button>
          ))}
        </div>
      )}
      {pageHits.length > 0 && (
        <div className="search-group">
          <span className="search-group-label">GO TO</span>
          {pageHits.map((page) => {
            const PageIcon = page.icon;
            return (
              <button key={page.id} onClick={() => onPick({ type: 'page', item: page })}>
                <span className="search-result-icon blue"><PageIcon size={15} /></span>
                <span className="search-result-copy">
                  <strong>{page.label}</strong>
                  <small>Open this workspace</small>
                </span>
                <ChevronRight size={14} />
              </button>
            );
          })}
        </div>
      )}
      <div className="search-hint"><kbd>↵</kbd> open first result <span>·</span> <kbd>esc</kbd> close</div>
    </div>
  );
}

export function Header({
  pageTitle,
  settings,
  invoices,
  customers,
  products,
  query,
  setQuery,
  onSearchPick,
  onOpenInvoice,
  onNavigate,
  onOpenHelp,
}) {
  const [searchOpen, setSearchOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [notificationsSeen, setNotificationsSeen] = useState(false);
  const searchWrapRef = useRef(null);
  const searchInputRef = useRef(null);
  const notificationRef = useRef(null);

  useClickOutside(searchWrapRef, () => setSearchOpen(false));
  useClickOutside(notificationRef, () => setNotificationsOpen(false));

  const pendingInvoices = invoices.filter((invoice) => invoice.status === 'Pending');
  const lowStock = products
    .filter((product) => product.stock <= (product.lowStock ?? settings.lowStockThreshold))
    .sort((a, b) => a.stock - b.stock);
  const totalAlerts = pendingInvoices.length + lowStock.length;
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'short',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        searchInputRef.current?.focus();
        setSearchOpen(true);
      }
      if (event.key === 'Escape') {
        setSearchOpen(false);
        setNotificationsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const pick = (result) => {
    onSearchPick(result);
    setQuery('');
    setSearchOpen(false);
    searchInputRef.current?.blur();
  };

  const firstResult = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return null;
    const invoice = invoices.find((item) => `${item.id} ${item.customerName}`.toLowerCase().includes(normalized));
    if (invoice) return { type: 'invoice', item: invoice };
    const customer = customers.find((item) => `${item.name} ${item.email} ${item.phone}`.toLowerCase().includes(normalized));
    if (customer) return { type: 'customer', item: customer };
    const product = products.find((item) => `${item.name} ${item.category}`.toLowerCase().includes(normalized));
    if (product) return { type: 'product', item: product };
    const page = [...workspaceNav, ...manageNav].find((item) => item.label.toLowerCase().includes(normalized));
    if (page) return { type: 'page', item: page };
    return null;
  }, [query, invoices, customers, products]);

  return (
    <header className="topbar">
      <div className="breadcrumb">
        <span>{settings.businessName}</span>
        <ChevronRight size={14} />
        <strong>{pageTitle}</strong>
      </div>

      <div className="topbar-actions">
        <div className="date-chip"><CalendarDays size={15} /><span>{dateLabel}</span></div>

        <div className="search-wrap" ref={searchWrapRef}>
          <Search size={16} />
          <input
            ref={searchInputRef}
            value={query}
            onChange={(event) => {
              setQuery(event.target.value);
              setSearchOpen(true);
            }}
            onFocus={() => setSearchOpen(true)}
            onKeyDown={(event) => {
              if (event.key === 'Enter' && firstResult) pick(firstResult);
              if (event.key === 'Escape') {
                setSearchOpen(false);
                searchInputRef.current?.blur();
              }
            }}
            placeholder="Search invoices, people, treats..."
            aria-label="Search anything"
          />
          <kbd>⌘ K</kbd>
          {searchOpen && query.trim() && (
            <SearchResults
              query={query}
              invoices={invoices}
              customers={customers}
              products={products}
              onPick={pick}
            />
          )}
        </div>

        <span className="sync-status"><i /> All changes saved</span>

        <IconButton label="Help and shortcuts" onClick={onOpenHelp}><CircleHelp size={18} /></IconButton>

        <div className="notification-wrap" ref={notificationRef}>
          <button
            className="notification-button"
            aria-label="Notifications"
            onClick={() => {
              setNotificationsOpen((open) => !open);
              setNotificationsSeen(true);
            }}
          >
            <Bell size={18} />
            {totalAlerts > 0 && !notificationsSeen && <i />}
          </button>
          {notificationsOpen && (
            <div className="notification-panel">
              <div className="notification-head">
                <div>
                  <strong>Notifications</strong>
                  <small>{totalAlerts} things need a little attention</small>
                </div>
                <span className="notification-count">{totalAlerts}</span>
              </div>
              <div className="notification-list">
                {pendingInvoices.slice(0, 3).map((invoice) => (
                  <button
                    key={invoice.id}
                    onClick={() => {
                      setNotificationsOpen(false);
                      onOpenInvoice(invoice);
                    }}
                  >
                    <span className="notification-icon amber"><Clock3 size={15} /></span>
                    <span>
                      <strong>{invoice.id} is awaiting payment</strong>
                      <small>{invoice.customerName} · {money(invoice.total)}</small>
                    </span>
                  </button>
                ))}
                {lowStock.slice(0, 3).map((product) => (
                  <button
                    key={product.id}
                    onClick={() => {
                      setNotificationsOpen(false);
                      onNavigate('products');
                    }}
                  >
                    <span className="notification-icon red"><AlertTriangle size={15} /></span>
                    <span>
                      <strong>{product.name} is running low</strong>
                      <small>{product.stock === 0 ? 'Out of stock' : `${product.stock} left · restock soon`}</small>
                    </span>
                  </button>
                ))}
                {totalAlerts === 0 && (
                  <div className="notification-empty">
                    <span>✦</span>
                    <strong>All caught up</strong>
                    <small>No low stock or pending payments right now.</small>
                  </div>
                )}
              </div>
              <button
                className="notification-foot"
                onClick={() => {
                  setNotificationsOpen(false);
                  onNavigate('invoices');
                }}
              >
                View all invoices <ArrowRight size={14} />
              </button>
            </div>
          )}
        </div>

        <button className="top-avatar" aria-label="Open settings" onClick={() => onNavigate('settings')}>RK</button>
      </div>
    </header>
  );
}

export function Footer({ onOpenHelp }) {
  return (
    <footer className="app-footer">
      <span>© {new Date().getFullYear()} {`Hunner Bakery`}</span>
      <a
        className="app-footer-partner"
        href={wixfoxWhatsAppUrl('footer')}
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Built by WixFox Digital Solutions — get a custom billing system on WhatsApp"
      >
        <WixfoxMark size={18} />
        <span>Powered by <strong>{WIXFOX.shortName}</strong></span>
        <em>Get a billing app like this</em>
        <ArrowRight size={13} aria-hidden="true" />
      </a>
      <button onClick={onOpenHelp}><CircleHelp size={14} /> Help & support</button>
    </footer>
  );
}
