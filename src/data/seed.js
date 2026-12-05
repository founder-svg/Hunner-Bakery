import { startOfDay } from '../lib/utils.js';

export const categories = ['Pastries', 'Breads', 'Cakes', 'Cookies'];

export const colorOptions = [
  { id: 'peach', label: 'Peach' },
  { id: 'wheat', label: 'Wheat' },
  { id: 'cocoa', label: 'Cocoa' },
  { id: 'blueberry', label: 'Blueberry' },
  { id: 'cinnamon', label: 'Cinnamon' },
  { id: 'strawberry', label: 'Strawberry' },
  { id: 'green', label: 'Pistachio' },
];

export const emojiOptions = ['🥐', '🍞', '🍫', '🧁', '🍥', '🥖', '🍰', '🍪', '🍩', '🥧', '🥨', '🍮', '🥯', '🎂'];

export const seedProducts = [
  { id: 'p01', name: 'Butter Croissant', category: 'Pastries', price: 85, cost: 38, stock: 24, lowStock: 8, emoji: '🥐', color: 'peach' },
  { id: 'p02', name: 'Sourdough Loaf', category: 'Breads', price: 180, cost: 82, stock: 12, lowStock: 6, emoji: '🍞', color: 'wheat' },
  { id: 'p03', name: 'Chocolate Éclair', category: 'Pastries', price: 120, cost: 52, stock: 9, lowStock: 8, emoji: '🍫', color: 'cocoa' },
  { id: 'p04', name: 'Blueberry Muffin', category: 'Cakes', price: 95, cost: 40, stock: 18, lowStock: 8, emoji: '🧁', color: 'blueberry' },
  { id: 'p05', name: 'Cinnamon Roll', category: 'Pastries', price: 110, cost: 45, stock: 7, lowStock: 8, emoji: '🍥', color: 'cinnamon' },
  { id: 'p06', name: 'Classic Baguette', category: 'Breads', price: 75, cost: 30, stock: 16, lowStock: 6, emoji: '🥖', color: 'wheat' },
  { id: 'p07', name: 'Strawberry Cake', category: 'Cakes', price: 650, cost: 310, stock: 4, lowStock: 4, emoji: '🍰', color: 'strawberry' },
  { id: 'p08', name: 'Almond Biscotti', category: 'Cookies', price: 140, cost: 62, stock: 22, lowStock: 8, emoji: '🍪', color: 'cocoa' },
  { id: 'p09', name: 'Chocolate Chip Cookie', category: 'Cookies', price: 65, cost: 24, stock: 31, lowStock: 10, emoji: '🍪', color: 'cinnamon' },
  { id: 'p10', name: 'Chocolate Cake Slice', category: 'Cakes', price: 150, cost: 64, stock: 10, lowStock: 6, emoji: '🍰', color: 'cocoa' },
  { id: 'p11', name: 'Rosemary Focaccia', category: 'Breads', price: 160, cost: 68, stock: 8, lowStock: 6, emoji: '🥯', color: 'wheat' },
  { id: 'p12', name: 'Lemon Tart', category: 'Pastries', price: 130, cost: 55, stock: 11, lowStock: 6, emoji: '🥧', color: 'peach' },
  { id: 'p13', name: 'Red Velvet Cupcake', category: 'Cakes', price: 90, cost: 38, stock: 14, lowStock: 8, emoji: '🧁', color: 'strawberry' },
  { id: 'p14', name: 'Multigrain Bread', category: 'Breads', price: 140, cost: 60, stock: 6, lowStock: 6, emoji: '🍞', color: 'wheat' },
  { id: 'p15', name: 'Palmier', category: 'Pastries', price: 70, cost: 26, stock: 20, lowStock: 8, emoji: '🥨', color: 'peach' },
  { id: 'p16', name: 'Oatmeal Raisin Cookie', category: 'Cookies', price: 70, cost: 27, stock: 25, lowStock: 10, emoji: '🍪', color: 'cinnamon' },
  { id: 'p17', name: 'Tiramisu Cup', category: 'Cakes', price: 220, cost: 95, stock: 5, lowStock: 5, emoji: '🍮', color: 'cocoa' },
  { id: 'p18', name: 'Garlic Bread Sticks', category: 'Breads', price: 120, cost: 48, stock: 13, lowStock: 6, emoji: '🥖', color: 'wheat' },
  { id: 'p19', name: 'Pistachio Danish', category: 'Pastries', price: 145, cost: 62, stock: 3, lowStock: 6, emoji: '🥐', color: 'green' },
  { id: 'p20', name: 'Double Choc Cookie', category: 'Cookies', price: 80, cost: 32, stock: 0, lowStock: 8, emoji: '🍪', color: 'cocoa' },
];

export const seedCustomers = [
  { id: 'c01', name: 'Aarav Mehta', email: 'aarav.mehta@email.com', phone: '+91 98250 11001', address: 'Bopal, Ahmedabad', notes: 'Loves sourdough. Usually visits before 10 AM.', joinedAt: '2025-03-12' },
  { id: 'c02', name: 'Diya Shah', email: 'diya.shah@email.com', phone: '+91 98250 11002', address: 'Satellite, Ahmedabad', notes: 'Orders celebration cakes for the office.', joinedAt: '2025-06-28' },
  { id: 'c03', name: 'Kabir Patel', email: 'kabir.patel@email.com', phone: '+91 98250 11003', address: 'Prahlad Nagar, Ahmedabad', notes: 'Prefers UPI and a printed receipt.', joinedAt: '2025-09-04' },
  { id: 'c04', name: 'Meera Joshi', email: 'meera.joshi@email.com', phone: '+91 98250 11004', address: 'Vastrapur, Ahmedabad', notes: 'Regular Sunday brunch order.', joinedAt: '2024-12-19' },
  { id: 'c05', name: 'Anaya Desai', email: 'anaya.desai@email.com', phone: '+91 98250 11005', address: 'Ellis Bridge, Ahmedabad', notes: 'Allergic to peanuts. No cross-contact.', joinedAt: '2026-01-08' },
  { id: 'c06', name: 'Rohan Iyer', email: 'rohan.iyer@email.com', phone: '+91 98250 11006', address: 'Maninagar, Ahmedabad', notes: 'Bulk buyer for a nearby café.', joinedAt: '2025-11-02' },
  { id: 'c07', name: 'Sara Khan', email: 'sara.khan@email.com', phone: '+91 98250 11007', address: 'Bodakdev, Ahmedabad', notes: 'Loves the lemon tart and cardamom buns.', joinedAt: '2026-04-14' },
  { id: 'c08', name: 'Vivaan Bhatt', email: 'vivaan.bhatt@email.com', phone: '+91 98250 11008', address: 'Chandkheda, Ahmedabad', notes: 'Corporate gifting during festivals.', joinedAt: '2025-08-23' },
];

const mulberry32 = (seed) => () => {
  let value = (seed += 0x6d2b79f5);
  value = Math.imul(value ^ (value >>> 15), value | 1);
  value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
  return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
};

const buildSeedInvoices = () => {
  const random = mulberry32(742019);
  const pick = (list) => list[Math.floor(random() * list.length)];
  const integer = (min, max) => min + Math.floor(random() * (max - min + 1));
  const today = startOfDay();
  const drafts = [];

  for (let offset = 41; offset >= 0; offset -= 1) {
    const day = new Date(today);
    day.setDate(day.getDate() - offset);
    const invoiceCount = offset === 0 ? 6 : integer(1, 3);

    for (let index = 0; index < invoiceCount; index += 1) {
      const lineCount = integer(1, 4);
      const chosen = new Map();

      while (chosen.size < lineCount) {
        const product = pick(seedProducts);
        chosen.set(product.id, product);
      }

      const items = [...chosen.values()].map((product) => ({
        productId: product.id,
        name: product.name,
        category: product.category,
        price: product.price,
        emoji: product.emoji,
        color: product.color,
        quantity: integer(1, 2),
      }));

      const subtotal = items.reduce((total, item) => total + item.price * item.quantity, 0);
      const discount = random() < 0.16 ? Math.round(subtotal * (integer(5, 10) / 100)) : 0;
      const tax = Math.round((subtotal - discount) * 0.05);
      const total = subtotal - discount + tax;
      const walkIn = random() < 0.24;
      const customer = walkIn ? null : pick(seedCustomers);
      const method = pick(['UPI', 'Cash', 'Card']);
      const status = offset <= 5 && random() < 0.2 ? 'Pending' : 'Paid';
      const date = new Date(day);
      date.setHours(8 + integer(0, 10), integer(0, 59), 0, 0);

      drafts.push({
        customerId: customer?.id ?? null,
        customerName: customer?.name ?? 'Walk-in customer',
        date: date.toISOString(),
        status,
        method,
        items,
        subtotal,
        discount,
        tax,
        total,
        notes: random() < 0.12 ? 'Please pack the cookies separately.' : '',
      });
    }
  }

  drafts.sort((a, b) => new Date(a.date) - new Date(b.date));

  return drafts
    .map((invoice, index) => ({
      ...invoice,
      id: `HB-${1001 + index}`,
      amountPaid: invoice.status === 'Paid' ? invoice.total : 0,
    }))
    .reverse();
};

export const seedInvoices = buildSeedInvoices();

export const nextInvoiceNumberFrom = (invoices, fallback = 1001) =>
  invoices.reduce((highest, invoice) => {
    const parts = String(invoice.id).split('-');
    const suffix = Number(parts[parts.length - 1]);
    return Number.isFinite(suffix) ? Math.max(highest, suffix + 1) : highest;
  }, fallback);

export const defaultSettings = {
  businessName: 'Hunner Bakery',
  tagline: 'BAKERY BILLING',
  email: 'hello@hunnerbakery.com',
  phone: '+91 98765 43210',
  address: '12, Garden Road, Ahmedabad, Gujarat 380015',
  gstin: '24AABCU9603R1ZM',
  currency: 'INR',
  invoicePrefix: 'HB',
  nextNumber: nextInvoiceNumberFrom(seedInvoices),
  taxRate: 5,
  taxEnabled: true,
  roundTotals: true,
  footerNote: 'Thank you for choosing Hunner Bakery. Baked with love, just for you. ♡',
  terms: 'Goods once sold cannot be returned. Please retain this invoice for any exchange within 24 hours.',
  lowStockThreshold: 8,
  methods: ['UPI', 'Cash', 'Card'],
  notifications: {
    lowStock: true,
    pendingPayments: true,
    dailySummary: true,
    sound: false,
  },
  team: [
    { id: 't1', name: 'Riya Kapoor', email: 'riya@hunnerbakery.com', role: 'Owner', active: true },
    { id: 't2', name: 'Arjun Nair', email: 'arjun@hunnerbakery.com', role: 'Manager', active: true },
    { id: 't3', name: 'Priya Shah', email: 'priya@hunnerbakery.com', role: 'Cashier', active: true },
    { id: 't4', name: 'Dev Patel', email: 'dev@hunnerbakery.com', role: 'Baker', active: false },
  ],
};
