import React, { useMemo, useState } from 'react';
import './App.css';

const initialItems = [
  {
    id: 1,
    name: 'Chromebooks',
    category: 'Technology',
    location: 'Media Center',
    quantity: 48,
    minimum: 55,
    condition: 'Good',
    owner: 'Mrs. Caldwell',
    notes: 'Cart A needs seven replacements before fall testing.',
  },
  {
    id: 2,
    name: 'Projector Bulbs',
    category: 'Technology',
    location: 'Supply Closet B',
    quantity: 12,
    minimum: 8,
    condition: 'New',
    owner: 'Mr. Guthrie',
    notes: 'Compatible with Epson classroom projectors.',
  },
  {
    id: 3,
    name: 'Copy Paper Cases',
    category: 'Office Supplies',
    location: 'Front Office',
    quantity: 18,
    minimum: 20,
    condition: 'New',
    owner: 'Admin Team',
    notes: 'Order before the last week of each month.',
  },
  {
    id: 4,
    name: 'Basketballs',
    category: 'Athletics',
    location: 'Gym Storage',
    quantity: 26,
    minimum: 15,
    condition: 'Fair',
    owner: 'Coach Davis',
    notes: 'Several are practice-only due to wear.',
  },
];

const categories = ['All', 'Technology', 'Office Supplies', 'Athletics', 'Furniture', 'Curriculum', 'Maintenance'];
const conditions = ['New', 'Good', 'Fair', 'Needs Repair'];
const blankForm = {
  name: '',
  category: 'Technology',
  location: '',
  quantity: 1,
  minimum: 1,
  condition: 'Good',
  owner: '',
  notes: '',
};

function App() {
  const [items, setItems] = useState(() => {
    const saved = window.localStorage.getItem('schooldex-items');
    return saved ? JSON.parse(saved) : initialItems;
  });
  const [form, setForm] = useState(blankForm);
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [editingId, setEditingId] = useState(null);

  const saveItems = (nextItems) => {
    setItems(nextItems);
    window.localStorage.setItem('schooldex-items', JSON.stringify(nextItems));
  };

  const stats = useMemo(() => {
    const totalUnits = items.reduce((sum, item) => sum + Number(item.quantity), 0);
    const lowStock = items.filter((item) => Number(item.quantity) <= Number(item.minimum)).length;
    const repair = items.filter((item) => item.condition === 'Needs Repair').length;
    const locations = new Set(items.map((item) => item.location).filter(Boolean)).size;
    return { totalUnits, lowStock, repair, locations };
  }, [items]);

  const filteredItems = useMemo(() => {
    const search = query.trim().toLowerCase();
    return items.filter((item) => {
      const matchesCategory = category === 'All' || item.category === category;
      const matchesSearch = [item.name, item.location, item.owner, item.notes]
        .join(' ')
        .toLowerCase()
        .includes(search);
      return matchesCategory && matchesSearch;
    });
  }, [items, query, category]);

  const handleChange = (event) => {
    const { name, value } = event.target;
    setForm((current) => ({
      ...current,
      [name]: name === 'quantity' || name === 'minimum' ? Number(value) : value,
    }));
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    const nextItem = {
      ...form,
      id: editingId ?? Date.now(),
      quantity: Math.max(0, Number(form.quantity)),
      minimum: Math.max(0, Number(form.minimum)),
    };

    const nextItems = editingId
      ? items.map((item) => (item.id === editingId ? nextItem : item))
      : [nextItem, ...items];

    saveItems(nextItems);
    setForm(blankForm);
    setEditingId(null);
  };

  const editItem = (item) => {
    setForm(item);
    setEditingId(item.id);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const deleteItem = (id) => {
    saveItems(items.filter((item) => item.id !== id));
    if (editingId === id) {
      setEditingId(null);
      setForm(blankForm);
    }
  };

  const lowStockItems = items.filter((item) => Number(item.quantity) <= Number(item.minimum));

  return (
    <main className="app-shell">
      <section className="hero">
        <div>
          <p className="eyebrow">Schooldex Inventory</p>
          <h1>Track school supplies, equipment, and restock needs in one friendly dashboard.</h1>
          <p className="hero-copy">
            Add items, monitor low stock, assign owners, and quickly find where every resource lives.
            Your inventory is saved in this browser so the site is ready when you come back.
          </p>
        </div>
        <div className="hero-card" aria-label="Inventory summary">
          <span className="hero-number">{stats.totalUnits}</span>
          <span>Total units tracked</span>
        </div>
      </section>

      <section className="stats-grid" aria-label="Inventory metrics">
        <article><strong>{items.length}</strong><span>Items</span></article>
        <article><strong>{stats.lowStock}</strong><span>Low stock</span></article>
        <article><strong>{stats.repair}</strong><span>Need repair</span></article>
        <article><strong>{stats.locations}</strong><span>Locations</span></article>
      </section>

      <section className="workspace">
        <form className="inventory-form" onSubmit={handleSubmit}>
          <div className="section-heading">
            <p className="eyebrow">{editingId ? 'Update item' : 'Add item'}</p>
            <h2>{editingId ? 'Edit inventory record' : 'New inventory record'}</h2>
          </div>

          <label>Item name<input required name="name" value={form.name} onChange={handleChange} placeholder="e.g., Dry erase markers" /></label>
          <div className="form-row">
            <label>Category<select name="category" value={form.category} onChange={handleChange}>{categories.filter((item) => item !== 'All').map((item) => <option key={item}>{item}</option>)}</select></label>
            <label>Condition<select name="condition" value={form.condition} onChange={handleChange}>{conditions.map((item) => <option key={item}>{item}</option>)}</select></label>
          </div>
          <div className="form-row">
            <label>Quantity<input min="0" type="number" name="quantity" value={form.quantity} onChange={handleChange} /></label>
            <label>Restock at<input min="0" type="number" name="minimum" value={form.minimum} onChange={handleChange} /></label>
          </div>
          <label>Location<input required name="location" value={form.location} onChange={handleChange} placeholder="e.g., Room 214 cabinet" /></label>
          <label>Owner<input name="owner" value={form.owner} onChange={handleChange} placeholder="Staff member or department" /></label>
          <label>Notes<textarea name="notes" value={form.notes} onChange={handleChange} placeholder="Serial numbers, order links, checkout details..." /></label>

          <div className="button-row">
            <button type="submit">{editingId ? 'Save changes' : 'Add to inventory'}</button>
            {editingId && <button className="secondary" type="button" onClick={() => { setEditingId(null); setForm(blankForm); }}>Cancel</button>}
          </div>
        </form>

        <section className="inventory-panel">
          <div className="section-heading panel-heading">
            <div>
              <p className="eyebrow">Find items fast</p>
              <h2>Inventory list</h2>
            </div>
            <div className="filters">
              <input aria-label="Search inventory" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search item, owner, location..." />
              <select aria-label="Filter by category" value={category} onChange={(event) => setCategory(event.target.value)}>{categories.map((item) => <option key={item}>{item}</option>)}</select>
            </div>
          </div>

          {lowStockItems.length > 0 && (
            <aside className="alert-box">
              <strong>Restock reminder:</strong> {lowStockItems.map((item) => item.name).join(', ')} at or below minimum.
            </aside>
          )}

          <div className="cards-grid">
            {filteredItems.map((item) => (
              <article className="item-card" key={item.id}>
                <div className="card-topline">
                  <span className="pill">{item.category}</span>
                  <span className={Number(item.quantity) <= Number(item.minimum) ? 'status low' : 'status ok'}>
                    {Number(item.quantity) <= Number(item.minimum) ? 'Low stock' : 'Stocked'}
                  </span>
                </div>
                <h3>{item.name}</h3>
                <p>{item.notes || 'No notes added yet.'}</p>
                <dl>
                  <div><dt>Quantity</dt><dd>{item.quantity}</dd></div>
                  <div><dt>Restock at</dt><dd>{item.minimum}</dd></div>
                  <div><dt>Location</dt><dd>{item.location}</dd></div>
                  <div><dt>Owner</dt><dd>{item.owner || 'Unassigned'}</dd></div>
                  <div><dt>Condition</dt><dd>{item.condition}</dd></div>
                </dl>
                <div className="card-actions">
                  <button className="secondary" type="button" onClick={() => editItem(item)}>Edit</button>
                  <button className="danger" type="button" onClick={() => deleteItem(item.id)}>Delete</button>
                </div>
              </article>
            ))}
          </div>

          {filteredItems.length === 0 && <p className="empty-state">No inventory items match that search yet.</p>}
        </section>
      </section>
    </main>
  );
}

export default App;
