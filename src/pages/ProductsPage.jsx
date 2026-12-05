import React, { useMemo, useState } from 'react';
import {
  ChevronDown,
  CircleDollarSign,
  Package,
  PackagePlus,
  Pencil,
  Plus,
  Search,
  Trash2,
  TriangleAlert,
} from 'lucide-react';
import { categories } from '../data/seed.js';
import { money, sum } from '../lib/utils.js';
import { IconButton, PageHeading, StatCard } from '../components/ui.jsx';

export default function ProductsPage({
  products,
  settings,
  onAddProduct,
  onEditProduct,
  onDeleteProduct,
  onRestock,
}) {
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All categories');
  const [sort, setSort] = useState('name');

  const lowStock = products.filter((product) => product.stock > 0 && product.stock <= (product.lowStock ?? settings.lowStockThreshold));
  const outOfStock = products.filter((product) => product.stock <= 0);
  const inventoryValue = sum(products, (product) => product.stock * (product.cost || product.price * 0.45));

  const filtered = useMemo(() => {
    const list = products.filter((product) => {
      const matchesCategory = category === 'All categories' || product.category === category;
      const matchesSearch = `${product.name} ${product.category}`.toLowerCase().includes(search.toLowerCase());
      return matchesCategory && matchesSearch;
    });

    return [...list].sort((a, b) => {
      if (sort === 'price') return b.price - a.price;
      if (sort === 'stock') return a.stock - b.stock;
      if (sort === 'value') return b.stock * b.price - a.stock * a.price;
      return a.name.localeCompare(b.name);
    });
  }, [products, category, search, sort]);

  return (
    <>
      <PageHeading
        eyebrow="THE GOOD STUFF"
        title="Products"
        description="A little inventory of all your freshly made favourites."
        action="Add product"
        onAction={onAddProduct}
        actionIcon={Plus}
      />

      <div className="stats-grid product-stats">
        <StatCard
          label="Products listed"
          value={products.length}
          delta={`${categories.length} categories`}
          deltaTone="neutral"
          icon={Package}
          subline="on the menu"
        />
        <StatCard
          label="Inventory value"
          value={money(inventoryValue)}
          delta={`${sum(products, (product) => product.stock)} items`}
          deltaTone="neutral"
          icon={CircleDollarSign}
          tone="blue"
          subline="at cost price"
        />
        <StatCard
          label="Low stock"
          value={lowStock.length}
          delta={lowStock.length ? 'Restock soon' : 'All good'}
          deltaTone={lowStock.length ? 'down' : 'up'}
          icon={TriangleAlert}
          tone="orange"
          subline="below threshold"
        />
        <StatCard
          label="Out of stock"
          value={outOfStock.length}
          delta={outOfStock.length ? 'Needs attention' : 'Fully stocked'}
          deltaTone={outOfStock.length ? 'down' : 'up'}
          icon={PackagePlus}
          tone="purple"
          subline="today"
        />
      </div>

      <div className="list-toolbar">
        <div className="search-inline grow">
          <Search size={15} />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search the menu..."
            aria-label="Search products"
          />
        </div>
        <div className="filter-select">
          <select value={category} onChange={(event) => setCategory(event.target.value)} aria-label="Filter category">
            <option>All categories</option>
            {categories.map((item) => <option key={item}>{item}</option>)}
          </select>
          <ChevronDown size={13} />
        </div>
        <div className="filter-select">
          <select value={sort} onChange={(event) => setSort(event.target.value)} aria-label="Sort products">
            <option value="name">Name A–Z</option>
            <option value="price">Highest price</option>
            <option value="stock">Lowest stock</option>
            <option value="value">Highest stock value</option>
          </select>
          <ChevronDown size={13} />
        </div>
      </div>

      <div className="inventory-grid">
        {filtered.map((product) => {
          const soldOut = product.stock <= 0;
          const low = !soldOut && product.stock <= (product.lowStock ?? settings.lowStockThreshold);
          return (
            <article className={`inventory-card ${soldOut ? 'out' : ''}`} key={product.id}>
              <button className={`inventory-image ${product.color}`} onClick={() => onEditProduct(product)} title={`Edit ${product.name}`}>
                {product.emoji}
              </button>
              <div className="inventory-info">
                <span>{product.category}</span>
                <h3>{product.name}</h3>
                <div className="inventory-pricing">
                  <strong>{money(product.price)}</strong>
                  <small className={soldOut ? 'out-stock' : low ? 'low-stock' : ''}>
                    {soldOut ? 'Out of stock' : low ? `Low · ${product.stock} left` : `${product.stock} in stock`}
                  </small>
                </div>
                <div className="stock-track">
                  <i style={{ width: `${Math.min((product.stock / Math.max((product.lowStock ?? 8) * 3, 1)) * 100, 100)}%` }} className={soldOut ? 'out' : low ? 'low' : ''} />
                </div>
              </div>
              <div className="inventory-actions">
                <IconButton label={`Restock ${product.name}`} onClick={() => onRestock(product)}><PackagePlus size={16} /></IconButton>
                <IconButton label={`Edit ${product.name}`} onClick={() => onEditProduct(product)}><Pencil size={15} /></IconButton>
                <IconButton label={`Delete ${product.name}`} className="danger" onClick={() => onDeleteProduct(product)}><Trash2 size={15} /></IconButton>
              </div>
            </article>
          );
        })}
      </div>

      {filtered.length === 0 && (
        <div className="panel list-empty">
          <span>🧁</span>
          <strong>No products match that search.</strong>
          <p>Try another name, category or clear your filters.</p>
        </div>
      )}
    </>
  );
}
