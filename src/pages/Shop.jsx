import { useEffect, useMemo, useState } from 'react';
import ProductCard from '../components/ProductCard.jsx';
import { products, CATEGORIES, GENDERS, forGender, formatPrice } from '../products.js';
import { go } from '../router.js';

const SORTS = {
  featured: ['Featured', () => 0],
  new: ['Newest', (a, b) => (b.badge === 'New') - (a.badge === 'New') || b.id - a.id],
  popular: ['Most popular', (a, b) => b.reviews - a.reviews],
  rating: ['Top rated', (a, b) => b.rating - a.rating],
  'price-asc': ['Price: low to high', (a, b) => a.price - b.price],
  'price-desc': ['Price: high to low', (a, b) => b.price - a.price],
};
const MAX_PRICE = Math.ceil(Math.max(...products.map((p) => p.price)) / 100) * 100;
// Sizes are grouped so a shoe size 40 isn't confused with a clothing size 40.
const SIZE_GROUPS = [['clothing', 'Clothing'], ['numeric', 'Waist / EU'], ['shoes', 'Shoes (EU)']];
const groupOf = (p, size) => (p.category === 'Shoes' ? 'shoes' : /^\d+$/.test(size) ? 'numeric' : 'clothing');
const sizeKeys = (p) => p.sizes.filter((s) => s !== 'One Size' && p.category !== 'Accessories').map((s) => `${groupOf(p, s)}:${s}`);
const ORDER = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
const sortSizes = (a, b) => (ORDER.includes(a) ? ORDER.indexOf(a) - ORDER.indexOf(b) : a - b);

export default function Shop({ params }) {
  const category = params.get('category') || '';
  const gender = params.get('gender') || '';
  const sale = params.get('sale') === '1';
  const q = params.get('q') || '';
  const sort = params.get('sort') || 'featured';
  const [maxPrice, setMaxPrice] = useState(MAX_PRICE);
  const [sizes, setSizes] = useState([]);
  const [inStock, setInStock] = useState(false);
  const [filtersOpen, setFiltersOpen] = useState(false);

  // Size filters only make sense inside one category, so reset them when it changes.
  useEffect(() => { setSizes([]); }, [category, gender]);

  // Filters that live in the URL so links like "Women › Dresses" can be shared.
  const setParam = (updates) => {
    const next = new URLSearchParams(params);
    Object.entries(updates).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
    go(`/shop${next.toString() ? `?${next}` : ''}`);
  };

  // Everything except the category filter (used for the category counts).
  const base = useMemo(() => products.filter((p) =>
    forGender(p, gender) &&
    (!sale || p.oldPrice) &&
    (!q || `${p.name} ${p.category} ${p.gender} ${p.colors.map((c) => c.name).join(' ')}`.toLowerCase().includes(q.toLowerCase())) &&
    p.price <= maxPrice &&
    (!sizes.length || sizeKeys(p).some((k) => sizes.includes(k))) &&
    (!inStock || p.stock > 0)
  ), [gender, sale, q, maxPrice, sizes, inStock]);

  const visible = useMemo(() => base.filter((p) => !category || p.category === category).sort(SORTS[sort][1]), [base, category, sort]);

  // Only show categories that actually have products for this gender.
  const cats = CATEGORIES.map((c) => [c, base.filter((p) => p.category === c).length]).filter(([c, n]) => n > 0 || c === category);
  const sizesHere = new Set(products.filter((p) => forGender(p, gender) && (!category || p.category === category)).flatMap(sizeKeys));

  const title = q ? `Results for “${q}”` : [gender && `${gender}’s`, category || (gender ? 'clothing' : sale ? '' : 'Shop all'), sale && 'Sale'].filter(Boolean).join(' ');
  const activeCount = [maxPrice < MAX_PRICE, sizes.length, inStock, sale].filter(Boolean).length;
  const clearAll = () => { setMaxPrice(MAX_PRICE); setSizes([]); setInStock(false); setParam({ sale: '', q: '' }); };

  return (
    <div className="container shop">
      <nav className="crumbs">
        <a href="#/">Home</a> / {gender ? <a href={`#/shop?gender=${gender}`}>{gender}</a> : <a href="#/shop">Shop</a>}
        {category && <> / <span>{category}</span></>}
      </nav>

      <div className="shop-top">
        <div>
          <h1>{title}</h1>
          <p className="muted">{visible.length} {visible.length === 1 ? 'product' : 'products'}</p>
        </div>
        <div className="shop-controls">
          <div className="seg" role="group" aria-label="Gender">
            <button className={!gender ? 'on' : ''} onClick={() => setParam({ gender: '' })}>All</button>
            {GENDERS.map((g) => (
              <button key={g} className={gender === g ? 'on' : ''} onClick={() => setParam({ gender: g, category: category && products.some((p) => p.category === category && forGender(p, g)) ? category : '' })}>{g}</button>
            ))}
          </div>
          <button className="btn ghost small filter-toggle" onClick={() => setFiltersOpen(!filtersOpen)}>Filters{activeCount ? ` (${activeCount})` : ''}</button>
          <label className="sort">
            <span>Sort</span>
            <select value={sort} onChange={(e) => setParam({ sort: e.target.value === 'featured' ? '' : e.target.value })}>
              {Object.entries(SORTS).map(([k, [label]]) => <option key={k} value={k}>{label}</option>)}
            </select>
          </label>
        </div>
      </div>

      <div className="cat-chips" role="tablist" aria-label="Categories">
        <button role="tab" aria-selected={!category} className={`chip ${!category ? 'on' : ''}`} onClick={() => setParam({ category: '' })}>
          All <span>{base.length}</span>
        </button>
        {cats.map(([c, n]) => (
          <button key={c} role="tab" aria-selected={category === c} className={`chip ${category === c ? 'on' : ''}`} onClick={() => setParam({ category: c })}>
            {c} <span>{n}</span>
          </button>
        ))}
      </div>

      <div className="shop-layout">
        <aside className={`filters ${filtersOpen ? 'open' : ''}`}>
          <div className="filter-group">
            <p className="label">Max price</p>
            <input type="range" min="100" max={MAX_PRICE} step="50" value={maxPrice} onChange={(e) => setMaxPrice(+e.target.value)} aria-label="Maximum price" />
            <p className="muted small range-val">Up to <strong>{formatPrice(maxPrice)}</strong></p>
          </div>
          {SIZE_GROUPS.map(([group, label]) => {
            const avail = [...sizesHere].filter((k) => k.startsWith(group + ':')).map((k) => k.split(':')[1]).sort(sortSizes);
            if (!avail.length) return null;
            return (
              <div key={label} className="filter-group">
                <p className="label">Size · {label}</p>
                <div className="pills">
                  {avail.map((s) => {
                    const k = `${group}:${s}`;
                    return <button key={k} className={`pill ${sizes.includes(k) ? 'on' : ''}`} onClick={() => setSizes(sizes.includes(k) ? sizes.filter((x) => x !== k) : [...sizes, k])}>{s}</button>;
                  })}
                </div>
              </div>
            );
          })}
          <div className="filter-group">
            <label className="check"><input type="checkbox" checked={sale} onChange={(e) => setParam({ sale: e.target.checked ? '1' : '' })} /> On sale</label>
            <label className="check"><input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} /> In stock only</label>
          </div>
          {activeCount > 0 && <button className="link" onClick={clearAll}>Clear filters</button>}
        </aside>

        <div>
          {visible.length ? (
            <div className="grid">{visible.map((p) => <ProductCard key={p.id} product={p} />)}</div>
          ) : (
            <div className="empty">
              <h3>No products found</h3>
              <p className="muted">Try removing a filter or searching for something else.</p>
              <button className="btn" onClick={() => { clearAll(); go('/shop'); }}>Show all products</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
