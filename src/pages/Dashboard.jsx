import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  Clock3,
  Package,
  Plus,
  ShoppingBag,
  Sparkles,
  Wallet,
  X,
} from 'lucide-react';
import {
  addDays,
  dayKey,
  formatShortDate,
  greeting,
  money,
  percentChange,
  startOfDay,
  sum,
} from '../lib/utils.js';
import { PageHeading, StatCard } from '../components/ui.jsx';
import { InvoiceTable } from './parts/InvoiceTable.jsx';

const compactMoney = (value) => {
  if (value >= 100000) return `₹${(value / 100000).toFixed(1)}L`;
  if (value >= 1000) return `₹${(value / 1000).toFixed(value >= 10000 ? 0 : 1)}k`;
  return `₹${Math.round(value)}`;
};

const buildSeries = (invoices, days) => {
  const today = startOfDay();
  const buckets = new Map();
  const series = [];

  for (let offset = days - 1; offset >= 0; offset -= 1) {
    const date = addDays(today, -offset);
    const key = dayKey(date);
    buckets.set(key, { date, revenue: 0, orders: 0 });
    series.push(key);
  }

  invoices
    .filter((invoice) => invoice.status === 'Paid')
    .forEach((invoice) => {
      const bucket = buckets.get(dayKey(invoice.date));
      if (bucket) {
        bucket.revenue += invoice.total;
        bucket.orders += 1;
      }
    });

  return series.map((key) => buckets.get(key));
};

function SalesChart({ series }) {
  const max = Math.max(...series.map((day) => day.revenue), 1);
  const ticks = [max, max * 0.66, max * 0.33, 0];

  return (
    <div className="chart-area">
      <div className="chart-grid">
        {ticks.map((tick) => <span key={tick}>{compactMoney(tick)}</span>)}
      </div>
      <div className="bar-chart" aria-label="Daily sales chart">
        {series.map((day, index) => {
          const height = Math.max((day.revenue / max) * 100, day.revenue > 0 ? 4 : 1.5);
          const isToday = index === series.length - 1;
          return (
            <div
              key={day.date.toISOString()}
              className={`chart-bar ${isToday ? 'highlight' : ''}`}
              style={{ height: `${height}%` }}
              title={`${formatShortDate(day.date)} · ${money(day.revenue)} · ${day.orders} orders`}
            />
          );
        })}
      </div>
      <div className="chart-dates">
        {series.map((day, index) => {
          const show = index === 0 || index === Math.floor(series.length / 3) || index === Math.floor((series.length * 2) / 3) || index === series.length - 1;
          return <span key={day.date.toISOString()}>{show ? formatShortDate(day.date) : ''}</span>;
        })}
      </div>
    </div>
  );
}

export default function Dashboard({ invoices, products, customers, settings, onNavigate, onOpenInvoice }) {
  const [range, setRange] = useState(28);
  const [tipVisible, setTipVisible] = useState(true);

  const stats = useMemo(() => {
    const now = new Date();
    const yesterday = addDays(now, -1);
    const todayInvoices = invoices.filter((invoice) => {
      const date = new Date(invoice.date);
      return date.toDateString() === now.toDateString();
    });
    const yesterdayInvoices = invoices.filter((invoice) => {
      const date = new Date(invoice.date);
      return date.toDateString() === yesterday.toDateString();
    });

    const revenueToday = sum(todayInvoices.filter((invoice) => invoice.status === 'Paid'), (invoice) => invoice.total);
    const revenueYesterday = sum(yesterdayInvoices.filter((invoice) => invoice.status === 'Paid'), (invoice) => invoice.total);
    const paidToday = todayInvoices.filter((invoice) => invoice.status === 'Paid');
    const paidYesterday = yesterdayInvoices.filter((invoice) => invoice.status === 'Paid');
    const avgToday = paidToday.length ? revenueToday / paidToday.length : 0;
    const avgYesterday = paidYesterday.length ? revenueYesterday / paidYesterday.length : 0;
    const pendingInvoices = invoices.filter((invoice) => invoice.status === 'Pending');
    const pendingTotal = sum(pendingInvoices, (invoice) => invoice.total);

    const lowStock = products.filter(
      (product) => product.stock <= (product.lowStock ?? settings.lowStockThreshold),
    );

    return {
      todayInvoices,
      revenueToday,
      revenueYesterday,
      ordersToday: todayInvoices.length,
      ordersYesterday: yesterdayInvoices.length,
      avgToday,
      avgYesterday,
      pendingInvoices,
      pendingTotal,
      lowStock,
      revenueDelta: percentChange(revenueToday, revenueYesterday),
      ordersDelta: percentChange(todayInvoices.length, yesterdayInvoices.length),
      avgDelta: percentChange(avgToday, avgYesterday),
    };
  }, [invoices, products, settings.lowStockThreshold]);

  const series = useMemo(() => buildSeries(invoices, range), [invoices, range]);
  const periodTotal = sum(series, (day) => day.revenue);
  const previousSeries = useMemo(() => {
    const today = startOfDay();
    const start = addDays(today, -(range * 2 - 1));
    const end = addDays(today, -range);
    return invoices.filter((invoice) => {
      if (invoice.status !== 'Paid') return false;
      const date = new Date(invoice.date);
      return date >= start && date <= end;
    });
  }, [invoices, range]);
  const previousTotal = sum(previousSeries, (invoice) => invoice.total);
  const periodDelta = percentChange(periodTotal, previousTotal);

  const bestsellers = useMemo(() => {
    const cutoff = addDays(new Date(), -30);
    const productMap = new Map();

    invoices
      .filter((invoice) => new Date(invoice.date) >= cutoff)
      .forEach((invoice) => {
        invoice.items.forEach((item) => {
          const existing = productMap.get(item.productId) || {
            id: item.productId,
            name: item.name,
            emoji: item.emoji,
            color: item.color,
            units: 0,
            revenue: 0,
          };
          existing.units += item.quantity;
          existing.revenue += item.price * item.quantity;
          productMap.set(item.productId, existing);
        });
      });

    return [...productMap.values()].sort((a, b) => b.revenue - a.revenue).slice(0, 4);
  }, [invoices]);

  const maxBestseller = Math.max(...bestsellers.map((item) => item.revenue), 1);
  const dateLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
  }).format(new Date()).toUpperCase();

  return (
    <>
      <PageHeading
        eyebrow={dateLabel}
        title={`${greeting()}, Riya ☀️`}
        description="Here’s what’s happening at your bakery today."
        action="New sale"
        onAction={() => onNavigate('sale')}
        actionIcon={Plus}
      />

      <div className="stats-grid">
        <StatCard
          label="Today's sales"
          value={money(stats.revenueToday)}
          delta={`${stats.revenueDelta >= 0 ? '+' : ''}${stats.revenueDelta.toFixed(1)}%`}
          icon={Banknote}
          subline="vs. yesterday"
        />
        <StatCard
          label="Orders today"
          value={String(stats.ordersToday).padStart(2, '0')}
          delta={`${stats.ordersDelta >= 0 ? '+' : ''}${stats.ordersDelta.toFixed(1)}%`}
          icon={ShoppingBag}
          tone="orange"
          subline="vs. yesterday"
        />
        <StatCard
          label="Average order"
          value={money(stats.avgToday)}
          delta={`${stats.avgDelta >= 0 ? '+' : ''}${stats.avgDelta.toFixed(1)}%`}
          icon={Wallet}
          tone="blue"
          subline="vs. yesterday"
        />
        <StatCard
          label="Pending payments"
          value={money(stats.pendingTotal)}
          delta={`${stats.pendingInvoices.length} invoices`}
          deltaTone="neutral"
          icon={Clock3}
          tone="purple"
          subline="needs attention"
        />
      </div>

      <div className="dashboard-grid">
        <section className="panel sales-panel">
          <div className="panel-heading">
            <div>
              <h2>Sales overview</h2>
              <p>A little look at your sweet success.</p>
            </div>
            <select className="select-button" value={range} onChange={(event) => setRange(Number(event.target.value))}>
              <option value={7}>Last 7 days</option>
              <option value={14}>Last 14 days</option>
              <option value={28}>Last 28 days</option>
            </select>
          </div>
          <div className="sales-total">
            <strong>{money(periodTotal)}</strong>
            <span className={`change ${periodDelta >= 0 ? 'up' : 'down'}`}>
              <ArrowUpRight size={14} /> {Math.abs(periodDelta).toFixed(1)}%
            </span>
            <small>compared to the previous {range} days</small>
          </div>
          <SalesChart series={series} />
        </section>

        <section className="panel bestsellers-panel">
          <div className="panel-heading">
            <div>
              <h2>Best sellers</h2>
              <p>Your customers’ favourites.</p>
            </div>
            <button className="text-button" onClick={() => onNavigate('products')}>View all <ArrowRight size={14} /></button>
          </div>
          <div className="bestseller-list">
            {bestsellers.map((product) => (
              <div className="bestseller-row" key={product.id}>
                <span className={`mini-product ${product.color}`}>{product.emoji}</span>
                <span className="bestseller-name">
                  <strong>{product.name}</strong>
                  <small>{product.units} sold this month</small>
                  <span className="bestseller-track"><i style={{ width: `${Math.max((product.revenue / maxBestseller) * 100, 6)}%` }} /></span>
                </span>
                <span className="bestseller-amount">{money(product.revenue)}</span>
              </div>
            ))}
            {bestsellers.length === 0 && <p className="panel-empty">Sales will show up here as soon as you ring up an order.</p>}
          </div>
          <div className="bestsellers-note"><Sparkles size={14} /> {bestsellers[0] ? `${bestsellers[0].name} is having a moment!` : 'Your first bestseller is waiting to be discovered.'}</div>
        </section>
      </div>

      <section className="panel recent-panel">
        <div className="panel-heading">
          <div><h2>Recent invoices</h2><p>Keep an eye on your latest orders.</p></div>
          <button className="text-button" onClick={() => onNavigate('invoices')}>See all invoices <ArrowRight size={14} /></button>
        </div>
        <InvoiceTable invoices={invoices.slice(0, 4)} onOpen={onOpenInvoice} compact />
      </section>

      <div className="dashboard-bottom">
        {tipVisible && (
          <div className="tip-card">
            <span className="tip-sparkle">✳</span>
            <div>
              <strong>Good things take time (and butter).</strong>
              <p>Your busiest hour is 9–10 AM. Make sure the display is stocked before the morning rush.</p>
            </div>
            <button aria-label="Dismiss tip" onClick={() => setTipVisible(false)}><X size={15} /></button>
          </div>
        )}
        <button className="inventory-alert" onClick={() => onNavigate('products')}>
          <span className="alert-icon"><Package size={17} /></span>
          <span>
            <strong>{stats.lowStock.length} items running low</strong>
            <small>{stats.lowStock.length ? 'Restock before they’re gone' : 'The display is looking beautifully full'}</small>
          </span>
          <ArrowRight size={16} />
        </button>
      </div>

      <div className="dashboard-regulars">
        <span className="regulars-label"><Sparkles size={13} /> {customers.length} regulars in your little black book</span>
        <button onClick={() => onNavigate('customers')}>Meet your customers <ArrowRight size={14} /></button>
      </div>
    </>
  );
}
