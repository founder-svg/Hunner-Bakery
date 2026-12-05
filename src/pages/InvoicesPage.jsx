import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowUpRight,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  Filter,
  Plus,
  Search,
} from 'lucide-react';
import {
  addDays,
  dayKey,
  downloadCsv,
  formatDateTime,
  money,
  startOfDay,
  sum,
} from '../lib/utils.js';
import { PageHeading } from '../components/ui.jsx';
import { InvoiceTable } from './parts/InvoiceTable.jsx';

const PAGE_SIZE = 8;

const periodMatches = (invoice, period) => {
  const date = new Date(invoice.date);
  const today = startOfDay();
  if (period === 'today') return date >= today;
  if (period === 'week') return date >= addDays(today, -6);
  if (period === 'month') {
    const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
    return date >= monthStart;
  }
  return true;
};

export default function InvoicesPage({ invoices, settings, onOpenInvoice, onNavigate, showToast }) {
  const [status, setStatus] = useState('All');
  const [period, setPeriod] = useState('all');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);

  const filtered = useMemo(() => invoices.filter((invoice) => {
    const matchesStatus = status === 'All' || invoice.status === status;
    const matchesPeriod = periodMatches(invoice, period);
    const matchesSearch = `${invoice.id} ${invoice.customerName} ${invoice.method}`.toLowerCase().includes(search.toLowerCase());
    return matchesStatus && matchesPeriod && matchesSearch;
  }), [invoices, status, period, search]);

  useEffect(() => {
    setPage(1);
  }, [status, period, search]);

  const pageCount = Math.max(Math.ceil(filtered.length / PAGE_SIZE), 1);
  const safePage = Math.min(page, pageCount);
  const visible = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  const monthStart = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
  const thisMonth = invoices.filter((invoice) => new Date(invoice.date) >= monthStart);
  const paidThisMonth = thisMonth.filter((invoice) => invoice.status === 'Paid');
  const pending = invoices.filter((invoice) => invoice.status === 'Pending');
  const pendingTotal = sum(pending, (invoice) => invoice.total);
  const paidRate = thisMonth.length ? (paidThisMonth.length / thisMonth.length) * 100 : 100;

  const exportInvoices = () => {
    const rows = [
      ['Invoice', 'Customer', 'Date', 'Items', 'Subtotal', 'Discount', 'GST', 'Total', 'Status', 'Payment'],
      ...filtered.map((invoice) => [
        invoice.id,
        invoice.customerName,
        formatDateTime(invoice.date),
        invoice.items.map((item) => `${item.name} x${item.quantity}`).join('; '),
        invoice.subtotal,
        invoice.discount,
        invoice.tax,
        invoice.total,
        invoice.status,
        invoice.method,
      ]),
    ];
    downloadCsv(`hunner-invoices-${dayKey(new Date())}.csv`, rows);
    showToast(`${filtered.length} invoices exported to CSV.`);
  };

  return (
    <>
      <PageHeading
        eyebrow="YOUR PAPER TRAIL, WITHOUT THE PAPER"
        title="Invoices"
        description="Every order, neatly tucked away in one place."
        action="New invoice"
        onAction={() => onNavigate('sale')}
        actionIcon={Plus}
      />

      <div className="invoice-summary-row">
        <div className="invoice-mini-stat">
          <span>Total this month</span>
          <strong>{money(sum(paidThisMonth, (invoice) => invoice.total))}</strong>
          <small><ArrowUpRight size={13} /> {thisMonth.length} invoices created</small>
        </div>
        <div className="invoice-mini-stat">
          <span>Invoices created</span>
          <strong>{thisMonth.length}</strong>
          <small>Across this month</small>
        </div>
        <div className="invoice-mini-stat">
          <span>Awaiting payment</span>
          <strong>{money(pendingTotal)}</strong>
          <small>Across {pending.length} invoices</small>
        </div>
        <div className="invoice-mini-stat">
          <span>Paid on time</span>
          <strong>{paidRate.toFixed(1)}%</strong>
          <small>Looking good <span>✦</span></small>
        </div>
      </div>

      <section className="panel invoice-list-panel">
        <div className="panel-heading invoice-list-heading">
          <div>
            <h2>All invoices</h2>
            <p>{filtered.length} showing · Updated just now</p>
          </div>
          <div className="list-actions">
            <div className="search-inline">
              <Search size={14} />
              <input
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search invoices..."
                aria-label="Search invoices"
              />
            </div>
            <div className="filter-select">
              <Filter size={14} />
              <select value={status} onChange={(event) => setStatus(event.target.value)} aria-label="Filter by status">
                <option value="All">All statuses</option>
                <option value="Paid">Paid</option>
                <option value="Pending">Pending</option>
              </select>
              <ChevronDown size={13} />
            </div>
            <div className="filter-select">
              <select value={period} onChange={(event) => setPeriod(event.target.value)} aria-label="Filter by period">
                <option value="all">All time</option>
                <option value="today">Today</option>
                <option value="week">Last 7 days</option>
                <option value="month">This month</option>
              </select>
              <ChevronDown size={13} />
            </div>
            <button className="button button-light" onClick={exportInvoices}>
              <Download size={15} /> Export
            </button>
          </div>
        </div>

        <InvoiceTable invoices={visible} onOpen={onOpenInvoice} />

        <div className="table-pagination">
          <span>
            Showing <strong>{filtered.length ? (safePage - 1) * PAGE_SIZE + 1 : 0}–{Math.min(safePage * PAGE_SIZE, filtered.length)}</strong> of <strong>{filtered.length}</strong> invoices
          </span>
          <div>
            <button disabled={safePage <= 1} onClick={() => setPage((value) => Math.max(1, value - 1))} aria-label="Previous page">
              <ChevronLeft size={15} />
            </button>
            {Array.from({ length: Math.min(pageCount, 5) }, (_, index) => {
              const start = Math.max(1, Math.min(safePage - 2, pageCount - 4));
              const number = start + index;
              if (number > pageCount) return null;
              return (
                <button
                  key={number}
                  className={safePage === number ? 'current' : ''}
                  onClick={() => setPage(number)}
                >
                  {number}
                </button>
              );
            })}
            <button disabled={safePage >= pageCount} onClick={() => setPage((value) => Math.min(pageCount, value + 1))} aria-label="Next page">
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </section>
    </>
  );
}
