import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Download,
  Package,
  Users,
  Wallet,
} from 'lucide-react';
import {
  addDays,
  dayKey,
  downloadCsv,
  formatDateTime,
  formatShortDate,
  initials,
  money,
  percentChange,
  startOfDay,
  sum,
} from '../lib/utils.js';
import { PageHeading, StatusPill } from '../components/ui.jsx';

const tabs = [
  { id: 'sales', label: 'Sales', icon: BarChart3 },
  { id: 'products', label: 'Products', icon: Package },
  { id: 'customers', label: 'Customers', icon: Users },
  { id: 'payments', label: 'Payments', icon: Wallet },
];

const compactMoney = (value) => {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(value)}`;
};

function ReportChart({ series }) {
  const max = Math.max(...series.map((day) => day.revenue), 1);
  return (
    <div className="report-chart">
      <div className="report-chart-bars">
        {series.map((day, index) => (
          <div
            key={day.date.toISOString()}
            className={`report-bar ${index === series.length - 1 ? 'highlight' : ''}`}
            style={{ height: `${Math.max((day.revenue / max) * 100, day.revenue ? 5 : 1.5)}%` }}
            title={`${formatShortDate(day.date)} · ${money(day.revenue)} · ${day.orders} orders`}
          />
        ))}
      </div>
      <div className="report-chart-dates">
        {series.map((day, index) => (
          <span key={day.date.toISOString()}>
            {index === 0 || index === Math.floor(series.length / 2) || index === series.length - 1 ? formatShortDate(day.date) : ''}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function ReportsPage({ invoices, customers, products, settings, onOpenInvoice, showToast }) {
  const [tab, setTab] = useState('sales');

  const data = useMemo(() => {
    const paid = invoices.filter((invoice) => invoice.status === 'Paid');
    const today = startOfDay();
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    const previousMonthStart = new Date(today.getFullYear(), today.getMonth() - 1, 1);
    const thisMonth = paid.filter((invoice) => new Date(invoice.date) >= monthStart);
    const lastMonth = paid.filter((invoice) => {
      const date = new Date(invoice.date);
      return date >= previousMonthStart && date < monthStart;
    });
    const monthRevenue = sum(thisMonth, (invoice) => invoice.total);
    const lastMonthRevenue = sum(lastMonth, (invoice) => invoice.total);
    const monthDelta = percentChange(monthRevenue, lastMonthRevenue);

    const daily = [];
    for (let offset = 13; offset >= 0; offset -= 1) {
      const date = addDays(today, -offset);
      const dayInvoices = paid.filter((invoice) => new Date(invoice.date).toDateString() === date.toDateString());
      daily.push({
        date,
        revenue: sum(dayInvoices, (invoice) => invoice.total),
        orders: dayInvoices.length,
      });
    }

    const productMap = new Map();
    paid.forEach((invoice) => invoice.items.forEach((item) => {
      const current = productMap.get(item.productId) || {
        id: item.productId,
        name: item.name,
        category: item.category,
        emoji: item.emoji,
        color: item.color,
        units: 0,
        revenue: 0,
      };
      current.units += item.quantity;
      current.revenue += item.price * item.quantity;
      productMap.set(item.productId, current);
    }));
    const topProducts = [...productMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 10);

    const customerMap = new Map();
    paid.forEach((invoice) => {
      const key = invoice.customerId || invoice.customerName;
      const current = customerMap.get(key) || {
        id: key,
        name: invoice.customerName,
        orders: 0,
        spent: 0,
        lastVisit: invoice.date,
      };
      current.orders += 1;
      current.spent += invoice.total;
      if (new Date(invoice.date) > new Date(current.lastVisit)) current.lastVisit = invoice.date;
      customerMap.set(key, current);
    });
    const topCustomers = [...customerMap.values()].sort((a, b) => b.spent - a.spent).slice(0, 10);

    const configuredMethods = settings.methods.length ? settings.methods : ['UPI', 'Cash', 'Card'];
    const paymentMethods = [...new Set([
      ...configuredMethods,
      ...paid.map((invoice) => invoice.method).filter(Boolean),
    ])].map((method) => {
      const methodInvoices = paid.filter((invoice) => invoice.method === method);
      return {
        method,
        amount: sum(methodInvoices, (invoice) => invoice.total),
        count: methodInvoices.length,
      };
    });
    const paymentTotal = sum(paymentMethods, (method) => method.amount);

    return {
      paid,
      thisMonth,
      monthRevenue,
      lastMonthRevenue,
      monthDelta,
      daily,
      topProducts,
      topCustomers,
      paymentMethods,
      paymentTotal,
      averageOrder: paid.length ? sum(paid, (invoice) => invoice.total) / paid.length : 0,
    };
  }, [invoices, settings.methods]);

  const monthLabel = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(new Date());
  const totalProductRevenue = sum(data.topProducts, (product) => product.revenue);

  const exportReport = () => {
    if (tab === 'sales') {
      downloadCsv(`hunner-sales-report-${dayKey(new Date())}.csv`, [
        ['Date', 'Orders', 'Revenue'],
        ...data.daily.map((day) => [formatShortDate(day.date), day.orders, day.revenue]),
      ]);
    } else if (tab === 'products') {
      downloadCsv(`hunner-product-report-${dayKey(new Date())}.csv`, [
        ['Product', 'Category', 'Units sold', 'Revenue'],
        ...data.topProducts.map((product) => [product.name, product.category, product.units, product.revenue]),
      ]);
    } else if (tab === 'customers') {
      downloadCsv(`hunner-customer-report-${dayKey(new Date())}.csv`, [
        ['Customer', 'Orders', 'Total spent', 'Last visit'],
        ...data.topCustomers.map((customer) => [customer.name, customer.orders, customer.spent, formatDateTime(customer.lastVisit)]),
      ]);
    } else {
      downloadCsv(`hunner-payment-report-${dayKey(new Date())}.csv`, [
        ['Payment method', 'Invoices', 'Amount'],
        ...data.paymentMethods.map((method) => [method.method, method.count, method.amount]),
      ]);
    }
    showToast(`${tab.charAt(0).toUpperCase() + tab.slice(1)} report exported.`);
  };

  return (
    <>
      <PageHeading
        eyebrow="NUMBERS WITH A LITTLE CONTEXT"
        title="Reports"
        description="A fresh perspective on how your bakery is doing."
        action="Export report"
        onAction={exportReport}
        actionIcon={Download}
      />

      <div className="report-feature">
        <div>
          <span className="eyebrow">{monthLabel.toUpperCase()}</span>
          <h2>{data.monthDelta >= 0 ? 'Your best month yet.' : 'A month to build on.'} <span>✳</span></h2>
          <p>
            Sales are {data.monthDelta >= 0 ? 'up' : 'down'} {Math.abs(data.monthDelta).toFixed(1)}% compared to last month.
            {' '}{data.topProducts[0] ? `${data.topProducts[0].name} is leading the pack with ${data.topProducts[0].units} sold.` : 'Ring up your first sale to start the story.'}
          </p>
          <button className="button button-light" onClick={exportReport}>
            <Download size={15} /> Download {tab} report
          </button>
        </div>
        <div className="report-feature-art">
          <span>₹</span><i>✳</i><b>↑</b>
        </div>
      </div>

      <div className="report-tabs">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button key={id} className={tab === id ? 'active' : ''} onClick={() => setTab(id)}>
            <Icon size={15} /> {label}
          </button>
        ))}
      </div>

      {tab === 'sales' && (
        <section className="panel report-panel">
          <div className="panel-heading">
            <div><h2>Sales performance</h2><p>The last 14 days, one little bar at a time.</p></div>
            <span className="report-period">Last 14 days</span>
          </div>
          <div className="report-metrics">
            <div><span>This month</span><strong>{money(data.monthRevenue)}</strong><small className={data.monthDelta >= 0 ? 'up' : 'down'}>{data.monthDelta >= 0 ? '+' : ''}{data.monthDelta.toFixed(1)}% vs last month</small></div>
            <div><span>Last month</span><strong>{money(data.lastMonthRevenue)}</strong><small>{data.lastMonthRevenue ? `${data.thisMonth.length} paid invoices this month` : 'No sales yet'}</small></div>
            <div><span>Average order</span><strong>{money(data.averageOrder)}</strong><small>Across {data.paid.length} paid invoices</small></div>
            <div><span>Best day</span><strong>{money(Math.max(...data.daily.map((day) => day.revenue), 0))}</strong><small>{formatShortDate(data.daily.reduce((best, day) => day.revenue > best.revenue ? day : best, data.daily[0]).date)}</small></div>
          </div>
          <ReportChart series={data.daily} />
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>DATE</th><th>ORDERS</th><th>REVENUE</th><th>AVERAGE ORDER</th><th>SHARE</th></tr></thead>
              <tbody>
                {[...data.daily].reverse().map((day) => (
                  <tr key={day.date.toISOString()}>
                    <td>{formatShortDate(day.date)}</td>
                    <td>{day.orders}</td>
                    <td className="amount-cell">{money(day.revenue)}</td>
                    <td>{day.orders ? money(day.revenue / day.orders) : '—'}</td>
                    <td>
                      <div className="share-cell">
                        <span><i style={{ width: `${(day.revenue / Math.max(...data.daily.map((item) => item.revenue), 1)) * 100}%` }} /></span>
                        <small>{compactMoney(day.revenue)}</small>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {tab === 'products' && (
        <section className="panel report-panel">
          <div className="panel-heading">
            <div><h2>Product performance</h2><p>What’s flying off the shelves and what’s not.</p></div>
            <span className="report-period">{data.topProducts.length} products</span>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>PRODUCT</th><th>CATEGORY</th><th>UNITS SOLD</th><th>REVENUE</th><th>SHARE</th></tr></thead>
              <tbody>
                {data.topProducts.map((product, index) => (
                  <tr key={product.id}>
                    <td>
                      <div className="customer-cell">
                        <span className={`mini-product ${product.color}`}>{product.emoji}</span>
                        <span><strong>{product.name}</strong><small className="inline-sub">#{index + 1} bestseller</small></span>
                      </div>
                    </td>
                    <td className="muted-cell">{product.category}</td>
                    <td>{product.units}</td>
                    <td className="amount-cell">{money(product.revenue)}</td>
                    <td>
                      <div className="share-cell">
                        <span><i style={{ width: `${(product.revenue / Math.max(totalProductRevenue, 1)) * 100}%` }} /></span>
                        <small>{((product.revenue / Math.max(totalProductRevenue, 1)) * 100).toFixed(0)}%</small>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.topProducts.length === 0 && <div className="list-empty"><span>🥖</span><strong>No product sales yet.</strong><p>Complete a sale to see product performance here.</p></div>}
          </div>
        </section>
      )}

      {tab === 'customers' && (
        <section className="panel report-panel">
          <div className="panel-heading">
            <div><h2>Customer insights</h2><p>A closer look at your regulars and new faces.</p></div>
            <span className="report-period">{customers.length} customers</span>
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>CUSTOMER</th><th>ORDERS</th><th>TOTAL SPENT</th><th>AVERAGE</th><th>LAST VISIT</th><th>STATUS</th></tr></thead>
              <tbody>
                {data.topCustomers.map((customer) => (
                  <tr key={customer.id}>
                    <td>
                      <div className="customer-detail">
                        <span className="customer-large-avatar peach">{initials(customer.name)}</span>
                        <span><strong>{customer.name}</strong><small>{customer.orders} paid orders</small></span>
                      </div>
                    </td>
                    <td>{customer.orders}</td>
                    <td className="amount-cell">{money(customer.spent)}</td>
                    <td>{money(customer.spent / Math.max(customer.orders, 1))}</td>
                    <td className="muted-cell">{formatDateTime(customer.lastVisit)}</td>
                    <td><StatusPill status={customer.orders > 1 ? 'Regular' : 'Paid'} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {data.topCustomers.length === 0 && <div className="list-empty"><span>👋</span><strong>No customer sales yet.</strong><p>Complete a sale to unlock customer insights.</p></div>}
          </div>
        </section>
      )}

      {tab === 'payments' && (
        <section className="panel report-panel">
          <div className="panel-heading">
            <div><h2>Payments summary</h2><p>Every rupee in, whether cash, card or UPI.</p></div>
            <span className="report-period">{money(data.paymentTotal)} collected</span>
          </div>
          <div className="payment-report-grid">
            {data.paymentMethods.map((method) => (
              <article className="payment-report-card" key={method.method}>
                <span className="payment-report-icon"><Wallet size={18} /></span>
                <div>
                  <span>{method.method}</span>
                  <strong>{money(method.amount)}</strong>
                  <small>{method.count} invoices · {((method.amount / Math.max(data.paymentTotal, 1)) * 100).toFixed(0)}% of revenue</small>
                </div>
                <span className="payment-share">
                  <i style={{ height: `${(method.amount / Math.max(data.paymentTotal, 1)) * 100}%` }} />
                </span>
              </article>
            ))}
          </div>
          <div className="payment-breakdown">
            {data.paymentMethods.map((method) => (
              <div key={method.method}>
                <span>{method.method}</span>
                <span className="payment-breakdown-track"><i style={{ width: `${(method.amount / Math.max(data.paymentTotal, 1)) * 100}%` }} /></span>
                <strong>{money(method.amount)}</strong>
              </div>
            ))}
          </div>
          <div className="table-scroll">
            <table className="data-table">
              <thead><tr><th>INVOICE</th><th>CUSTOMER</th><th>METHOD</th><th>DATE</th><th>AMOUNT</th><th>STATUS</th></tr></thead>
              <tbody>
                {data.paid.slice(0, 8).map((invoice) => (
                  <tr key={invoice.id} className="clickable-row" onClick={() => onOpenInvoice(invoice)}>
                    <td><span className="invoice-id">{invoice.id}</span></td>
                    <td>{invoice.customerName}</td>
                    <td>{invoice.method}</td>
                    <td className="muted-cell">{formatDateTime(invoice.date)}</td>
                    <td className="amount-cell">{money(invoice.total)}</td>
                    <td><StatusPill status={invoice.status} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <div className="report-footnote">
        <span>All figures are calculated live from your invoices. Export any tab for a CSV snapshot.</span>
        <button onClick={() => setTab('sales')}>Back to sales <ArrowRight size={14} /></button>
      </div>
    </>
  );
}
