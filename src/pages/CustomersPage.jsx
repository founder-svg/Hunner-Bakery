import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  Download,
  Eye,
  Pencil,
  Plus,
  Search,
  ShoppingBag,
  Trash2,
  Users,
  Wallet,
} from 'lucide-react';
import {
  dayKey,
  downloadCsv,
  formatDateTime,
  initials,
  money,
  sum,
} from '../lib/utils.js';
import { IconButton, PageHeading, StatCard } from '../components/ui.jsx';

const avatarColors = ['peach', 'purple', 'blue', 'green', 'orange'];
const avatarColor = (name = '') => {
  const value = [...name].reduce((total, letter) => total + letter.charCodeAt(0), 0);
  return avatarColors[value % avatarColors.length];
};

export default function CustomersPage({
  customers,
  invoices,
  onAddCustomer,
  onEditCustomer,
  onDeleteCustomer,
  onOpenCustomer,
  showToast,
}) {
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState('spent');

  const enriched = useMemo(() => customers.map((customer) => {
    const orders = invoices
      .filter((invoice) => invoice.customerId === customer.id || invoice.customerName === customer.name)
      .sort((a, b) => new Date(b.date) - new Date(a.date));
    const paid = orders.filter((invoice) => invoice.status === 'Paid');
    const spent = sum(paid, (invoice) => invoice.total);
    const pending = sum(orders.filter((invoice) => invoice.status === 'Pending'), (invoice) => invoice.total);
    return {
      ...customer,
      orders: orders.length,
      spent,
      pending,
      lastVisit: orders[0]?.date || null,
      average: paid.length ? spent / paid.length : 0,
    };
  }), [customers, invoices]);

  const filtered = useMemo(() => {
    const list = enriched.filter((customer) =>
      `${customer.name} ${customer.email} ${customer.phone}`.toLowerCase().includes(search.toLowerCase()),
    );
    return [...list].sort((a, b) => {
      if (sort === 'name') return a.name.localeCompare(b.name);
      if (sort === 'orders') return b.orders - a.orders;
      if (sort === 'recent') return new Date(b.lastVisit || 0) - new Date(a.lastVisit || 0);
      return b.spent - a.spent;
    });
  }, [enriched, search, sort]);

  const returning = enriched.filter((customer) => customer.orders > 1).length;
  const totalSpent = sum(enriched, (customer) => customer.spent);
  const averageValue = customers.length ? totalSpent / customers.length : 0;
  const outstanding = sum(enriched, (customer) => customer.pending);

  const exportCustomers = () => {
    const rows = [
      ['Customer', 'Email', 'Phone', 'Address', 'Orders', 'Total spent', 'Average order', 'Last visit'],
      ...filtered.map((customer) => [
        customer.name,
        customer.email,
        customer.phone,
        customer.address,
        customer.orders,
        customer.spent,
        Math.round(customer.average),
        customer.lastVisit ? formatDateTime(customer.lastVisit) : '—',
      ]),
    ];
    downloadCsv(`hunner-customers-${dayKey(new Date())}.csv`, rows);
    showToast(`${filtered.length} customers exported to CSV.`);
  };

  return (
    <>
      <PageHeading
        eyebrow="YOUR REGULARS & NEW FACES"
        title="Customers"
        description="The people who make every bake worth it."
        action="Add customer"
        onAction={onAddCustomer}
        actionIcon={Plus}
      />

      <div className="stats-grid customer-stats">
        <StatCard
          label="Total customers"
          value={customers.length}
          delta={`${returning} returning`}
          deltaTone="neutral"
          icon={Users}
          subline="in your little black book"
        />
        <StatCard
          label="Lifetime revenue"
          value={money(totalSpent)}
          delta={`${money(outstanding)} pending`}
          deltaTone={outstanding ? 'down' : 'up'}
          icon={Wallet}
          tone="blue"
          subline="from paid invoices"
        />
        <StatCard
          label="Average value"
          value={money(averageValue)}
          delta={`${returning} regulars`}
          deltaTone="neutral"
          icon={ShoppingBag}
          tone="orange"
          subline="per customer"
        />
      </div>

      <div className="list-toolbar">
        <div className="search-inline grow">
          <Search size={15} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name, email or phone..."
            aria-label="Search customers"
          />
        </div>
        <div className="filter-select">
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort customers">
            <option value="spent">Top spenders</option>
            <option value="orders">Most orders</option>
            <option value="recent">Most recent</option>
            <option value="name">Name A–Z</option>
          </select>
          <ChevronDown size={13} />
        </div>
        <button className="button button-light" onClick={exportCustomers}>
          <Download size={15} /> Export list
        </button>
      </div>

      <section className="panel customer-list-panel">
        <div className="panel-heading">
          <div>
            <h2>Your lovely regulars</h2>
            <p>{filtered.length} customers shown</p>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table customer-table">
            <thead>
              <tr>
                <th>CUSTOMER</th>
                <th>ORDERS</th>
                <th>TOTAL SPENT</th>
                <th>LAST VISIT</th>
                <th>PENDING</th>
                <th aria-label="Actions" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((customer) => (
                <tr key={customer.id} className="clickable-row" onClick={() => onOpenCustomer(customer)}>
                  <td>
                    <div className="customer-detail">
                      <span className={`customer-large-avatar ${avatarColor(customer.name)}`}>{initials(customer.name)}</span>
                      <span>
                        <strong>{customer.name}</strong>
                        <small>{customer.email || customer.phone || 'No contact details yet'}</small>
                      </span>
                    </div>
                  </td>
                  <td>{customer.orders} orders</td>
                  <td className="amount-cell">{money(customer.spent)}</td>
                  <td className="muted-cell">{customer.lastVisit ? formatDateTime(customer.lastVisit) : 'No visits yet'}</td>
                  <td className={customer.pending ? 'amount-cell pending-amount' : 'muted-cell'}>
                    {customer.pending ? money(customer.pending) : '—'}
                  </td>
                  <td>
                    <div className="row-actions">
                      <IconButton
                        label={`View ${customer.name}`}
                        onClick={(event) => { event.stopPropagation(); onOpenCustomer(customer); }}
                      >
                        <Eye size={16} />
                      </IconButton>
                      <IconButton
                        label={`Edit ${customer.name}`}
                        onClick={(event) => { event.stopPropagation(); onEditCustomer(customer); }}
                      >
                        <Pencil size={15} />
                      </IconButton>
                      <IconButton
                        label={`Delete ${customer.name}`}
                        className="danger"
                        onClick={(event) => { event.stopPropagation(); onDeleteCustomer(customer); }}
                      >
                        <Trash2 size={15} />
                      </IconButton>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="list-empty">
            <span>👋</span>
            <strong>No customers match that search.</strong>
            <p>Try another name or add a new regular to the list.</p>
          </div>
        )}
      </section>
    </>
  );
}
