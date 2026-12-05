import React, { useEffect, useMemo, useRef, useState } from 'react';
import { defaultSettings, nextInvoiceNumberFrom, seedCustomers, seedInvoices, seedProducts } from './data/seed.js';
import { uid } from './lib/utils.js';
import { usePersistentState } from './hooks/usePersistentState.js';
import { Footer, Header, Sidebar } from './components/Layout.jsx';
import { ConfirmDialog, Toast } from './components/ui.jsx';
import { InvoiceModal } from './components/InvoiceModal.jsx';
import { ProductModal } from './components/ProductModal.jsx';
import { CustomerModal, CustomerProfile } from './components/CustomerModal.jsx';
import { HelpModal } from './components/HelpModal.jsx';
import { RestockModal } from './components/RestockModal.jsx';
import Dashboard from './pages/Dashboard.jsx';
import SalePage from './pages/SalePage.jsx';
import InvoicesPage from './pages/InvoicesPage.jsx';
import ProductsPage from './pages/ProductsPage.jsx';
import CustomersPage from './pages/CustomersPage.jsx';
import ReportsPage from './pages/ReportsPage.jsx';
import SettingsPage from './pages/SettingsPage.jsx';

const STORAGE_KEYS = {
  products: 'hunner.products.v3',
  customers: 'hunner.customers.v3',
  invoices: 'hunner.invoices.v3',
  settings: 'hunner.settings.v3',
};

const isList = (value) => Array.isArray(value) && value.every((item) => item && typeof item === 'object');
const isSettingsObject = (value) => Boolean(value) && typeof value === 'object' && !Array.isArray(value);

const pageTitles = {
  dashboard: 'Overview',
  sale: 'New sale',
  invoices: 'Invoices',
  products: 'Products',
  customers: 'Customers',
  reports: 'Reports',
  settings: 'Settings',
};

export default function App() {
  const [active, setActive] = useState('dashboard');
  const [products, setProducts] = usePersistentState(STORAGE_KEYS.products, seedProducts, isList);
  const [customers, setCustomers] = usePersistentState(STORAGE_KEYS.customers, seedCustomers, isList);
  const [invoices, setInvoices] = usePersistentState(STORAGE_KEYS.invoices, seedInvoices, isList);
  const [storedSettings, setStoredSettings] = usePersistentState(STORAGE_KEYS.settings, defaultSettings, isSettingsObject);

  const settings = useMemo(() => ({
    ...defaultSettings,
    ...storedSettings,
    notifications: {
      ...defaultSettings.notifications,
      ...(storedSettings?.notifications && typeof storedSettings.notifications === 'object' ? storedSettings.notifications : {}),
    },
    methods: Array.isArray(storedSettings?.methods) && storedSettings.methods.length ? storedSettings.methods : defaultSettings.methods,
    team: Array.isArray(storedSettings?.team) ? storedSettings.team : defaultSettings.team,
  }), [storedSettings]);

  const [cart, setCart] = useState([]);
  const [selectedCustomerId, setSelectedCustomerId] = useState('walkin');
  const [query, setQuery] = useState('');
  const [toast, setToast] = useState(null);
  const [selectedInvoiceId, setSelectedInvoiceId] = useState(null);
  const [productModal, setProductModal] = useState(null);
  const [customerModal, setCustomerModal] = useState(null);
  const [restockTarget, setRestockTarget] = useState(null);
  const [profileCustomerId, setProfileCustomerId] = useState(null);
  const [helpOpen, setHelpOpen] = useState(false);
  const [confirmConfig, setConfirmConfig] = useState(null);
  const toastTimer = useRef(null);

  useEffect(() => {
    document.title = `${pageTitles[active] || 'Overview'} · Hunner Bakery`;
  }, [active]);

  useEffect(() => () => window.clearTimeout(toastTimer.current), []);

  const showToast = (message, type = 'success') => {
    setToast({ message, type, id: Date.now() });
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(null), 3400);
  };

  const navigate = (id) => {
    setActive(id);
    setQuery('');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  useEffect(() => {
    const onKeyDown = (event) => {
      if (event.key === 'F2') {
        event.preventDefault();
        setActive('sale');
      } else if (event.key === 'F3') {
        event.preventDefault();
        setActive('invoices');
      } else if (event.key === 'F4') {
        event.preventDefault();
        setActive('products');
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const selectedInvoice = invoices.find((invoice) => invoice.id === selectedInvoiceId) || null;
  const profileCustomer = customers.find((customer) => customer.id === profileCustomerId) || null;

  const openInvoice = (invoice) => setSelectedInvoiceId(invoice.id);

  const handleSearchPick = (result) => {
    if (result.type === 'invoice') {
      setSelectedInvoiceId(result.item.id);
    } else if (result.type === 'customer') {
      navigate('customers');
      setProfileCustomerId(result.item.id);
    } else if (result.type === 'product') {
      navigate('products');
      setProductModal({ mode: 'edit', product: result.item });
    } else if (result.type === 'page') {
      navigate(result.item.id);
    }
  };

  const saveProduct = (product) => {
    if (product.id) {
      setProducts((items) => items.map((item) => item.id === product.id ? product : item));
      showToast(`${product.name} updated.`);
    } else {
      const created = { ...product, id: uid('p') };
      setProducts((items) => [created, ...items]);
      showToast(`${created.name} added to the menu.`);
    }
    setProductModal(null);
  };

  const deleteProduct = (product) => {
    setConfirmConfig({
      title: 'Delete this product?',
      message: `“${product.name}” will be removed from the menu. Past invoices will keep their original item names, so your history stays intact.`,
      confirmLabel: 'Delete product',
      tone: 'danger',
      onConfirm: () => {
        setProducts((items) => items.filter((item) => item.id !== product.id));
        setCart((items) => items.filter((item) => item.id !== product.id));
        showToast(`${product.name} removed from the menu.`, 'info');
      },
    });
  };

  const restockProduct = (product, quantity, note) => {
    setProducts((items) => items.map((item) => item.id === product.id ? { ...item, stock: item.stock + quantity } : item));
    showToast(`Added ${quantity} ${product.name} to stock${note ? ` · ${note}` : ''}.`);
    setRestockTarget(null);
  };

  const saveCustomer = (customer) => {
    if (customer.id) {
      setCustomers((items) => items.map((item) => item.id === customer.id ? customer : item));
      showToast(`${customer.name} updated.`);
    } else {
      const created = { ...customer, id: uid('c') };
      setCustomers((items) => [created, ...items]);
      if (customerModal?.fromSale) setSelectedCustomerId(created.id);
      showToast(`${created.name} added to your customers.`);
    }
    setCustomerModal(null);
  };

  const deleteCustomer = (customer) => {
    setConfirmConfig({
      title: 'Delete this customer?',
      message: `“${customer.name}” will be removed from your customer list. Their past invoices will stay in your records.`,
      confirmLabel: 'Delete customer',
      tone: 'danger',
      onConfirm: () => {
        setCustomers((items) => items.filter((item) => item.id !== customer.id));
        setInvoices((items) => items.map((invoice) => invoice.customerId === customer.id ? { ...invoice, customerId: null } : invoice));
        if (selectedCustomerId === customer.id) setSelectedCustomerId('walkin');
        if (profileCustomerId === customer.id) setProfileCustomerId(null);
        showToast(`${customer.name} removed from your customers.`, 'info');
      },
    });
  };

  const startSaleForCustomer = (customer) => {
    setSelectedCustomerId(customer.id);
    setProfileCustomerId(null);
    navigate('sale');
    showToast(`New sale started for ${customer.name}.`, 'info');
  };

  const completeSale = ({ cart: saleItems, customerId, paymentMethod, subtotal, discount, tax, total }) => {
    const customer = customers.find((item) => item.id === customerId) || null;
    const nextNumber = Math.max(
      Number(settings.nextNumber) || 1001,
      nextInvoiceNumberFrom(invoices, 1001),
    );
    const invoice = {
      id: `${settings.invoicePrefix}-${nextNumber}`,
      customerId: customer?.id ?? null,
      customerName: customer?.name ?? 'Walk-in customer',
      date: new Date().toISOString(),
      status: 'Paid',
      method: paymentMethod,
      items: saleItems.map((item) => ({
        productId: item.id,
        name: item.name,
        category: item.category,
        price: item.price,
        emoji: item.emoji,
        color: item.color,
        quantity: item.quantity,
      })),
      subtotal,
      discount,
      tax,
      total,
      notes: '',
      amountPaid: total,
    };

    setInvoices((items) => [invoice, ...items]);
    setStoredSettings((current) => ({ ...current, nextNumber: nextNumber + 1 }));
    setProducts((items) => items.map((product) => {
      const sold = saleItems.find((item) => item.id === product.id);
      return sold ? { ...product, stock: Math.max(0, product.stock - sold.quantity) } : product;
    }));
    setCart([]);
    setSelectedInvoiceId(invoice.id);
    showToast('Sale complete! Your receipt is ready.');
  };

  const markInvoicePaid = (invoiceId) => {
    setInvoices((items) => items.map((invoice) => invoice.id === invoiceId
      ? { ...invoice, status: 'Paid', amountPaid: invoice.total }
      : invoice));
    showToast('Payment recorded. Invoice marked as paid.');
  };

  const duplicateInvoice = (invoice) => {
    const rebuilt = invoice.items.map((item) => {
      const product = products.find((entry) => entry.id === item.productId);
      return {
        ...(product || {
          id: item.productId,
          name: item.name,
          category: item.category,
          price: item.price,
          emoji: item.emoji,
          color: item.color,
          stock: item.quantity + 10,
          lowStock: 0,
        }),
        id: item.productId,
        quantity: item.quantity,
      };
    });
    setCart(rebuilt);
    setSelectedCustomerId(invoice.customerId || 'walkin');
    setSelectedInvoiceId(null);
    navigate('sale');
    showToast('Invoice items loaded into a fresh sale.', 'info');
  };

  const saveSettings = (nextSettings) => {
    setStoredSettings(nextSettings);
  };

  const resetDemo = () => {
    setConfirmConfig({
      title: 'Reset the demo workspace?',
      message: 'All products, customers, invoices and settings in this browser will be replaced with the original sample data. This cannot be undone.',
      confirmLabel: 'Reset demo data',
      tone: 'danger',
      onConfirm: () => {
        Object.values(STORAGE_KEYS).forEach((key) => window.localStorage.removeItem(key));
        window.location.reload();
      },
    });
  };

  return (
    <div className="app-shell">
      <Sidebar
        active={active}
        onNavigate={navigate}
        settings={settings}
        invoices={invoices}
        products={products}
        onOpenHelp={() => setHelpOpen(true)}
      />

      <div className="app-main">
        <Header
          pageTitle={pageTitles[active] || 'Overview'}
          settings={settings}
          invoices={invoices}
          customers={customers}
          products={products}
          query={query}
          setQuery={setQuery}
          onSearchPick={handleSearchPick}
          onOpenInvoice={openInvoice}
          onNavigate={navigate}
          onOpenHelp={() => setHelpOpen(true)}
        />

        <main className={`main-content ${active === 'sale' ? 'main-content-sale' : ''}`}>
          {active === 'dashboard' && (
            <Dashboard
              invoices={invoices}
              products={products}
              customers={customers}
              settings={settings}
              onNavigate={navigate}
              onOpenInvoice={openInvoice}
            />
          )}
          {active === 'sale' && (
            <SalePage
              products={products}
              customers={customers}
              settings={settings}
              cart={cart}
              setCart={setCart}
              selectedCustomerId={selectedCustomerId}
              setSelectedCustomerId={setSelectedCustomerId}
              onCheckout={completeSale}
              onAddCustomer={() => setCustomerModal({ mode: 'new', fromSale: true })}
              showToast={showToast}
            />
          )}
          {active === 'invoices' && (
            <InvoicesPage
              invoices={invoices}
              settings={settings}
              onOpenInvoice={openInvoice}
              onNavigate={navigate}
              showToast={showToast}
            />
          )}
          {active === 'products' && (
            <ProductsPage
              products={products}
              settings={settings}
              onAddProduct={() => setProductModal({ mode: 'new' })}
              onEditProduct={(product) => setProductModal({ mode: 'edit', product })}
              onDeleteProduct={deleteProduct}
              onRestock={setRestockTarget}
            />
          )}
          {active === 'customers' && (
            <CustomersPage
              customers={customers}
              invoices={invoices}
              onAddCustomer={() => setCustomerModal({ mode: 'new' })}
              onEditCustomer={(customer) => setCustomerModal({ mode: 'edit', customer })}
              onDeleteCustomer={deleteCustomer}
              onOpenCustomer={(customer) => setProfileCustomerId(customer.id)}
            />
          )}
          {active === 'reports' && (
            <ReportsPage
              invoices={invoices}
              customers={customers}
              products={products}
              settings={settings}
              onOpenInvoice={openInvoice}
              showToast={showToast}
            />
          )}
          {active === 'settings' && (
            <SettingsPage
              settings={settings}
              onSave={saveSettings}
              onReset={resetDemo}
              showToast={showToast}
            />
          )}
        </main>

        <Footer onOpenHelp={() => setHelpOpen(true)} />
      </div>

      {selectedInvoice && (
        <InvoiceModal
          invoice={selectedInvoice}
          settings={settings}
          onClose={() => setSelectedInvoiceId(null)}
          onMarkPaid={markInvoicePaid}
          onDuplicate={duplicateInvoice}
        />
      )}

      {productModal && (
        <ProductModal
          product={productModal.mode === 'edit' ? productModal.product : null}
          settings={settings}
          onClose={() => setProductModal(null)}
          onSave={saveProduct}
        />
      )}

      {customerModal && (
        <CustomerModal
          customer={customerModal.mode === 'edit' ? customerModal.customer : null}
          onClose={() => setCustomerModal(null)}
          onSave={saveCustomer}
        />
      )}

      {restockTarget && (
        <RestockModal
          product={restockTarget}
          onClose={() => setRestockTarget(null)}
          onSave={(quantity, note) => restockProduct(restockTarget, quantity, note)}
        />
      )}

      {profileCustomer && (
        <CustomerProfile
          customer={profileCustomer}
          invoices={invoices}
          onClose={() => setProfileCustomerId(null)}
          onEdit={() => {
            setProfileCustomerId(null);
            setCustomerModal({ mode: 'edit', customer: profileCustomer });
          }}
          onStartSale={() => startSaleForCustomer(profileCustomer)}
          onOpenInvoice={openInvoice}
        />
      )}

      {helpOpen && <HelpModal onClose={() => setHelpOpen(false)} />}

      <ConfirmDialog config={confirmConfig} onClose={() => setConfirmConfig(null)} />
      <Toast toast={toast} onClose={() => setToast(null)} />
    </div>
  );
}
