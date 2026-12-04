import { useEffect, useState } from 'react';
import ProductImage from '../components/ProductImage.jsx';
import ProductRow from '../components/ProductRow.jsx';
import HeartButton from '../components/HeartButton.jsx';
import Stars from '../components/Stars.jsx';
import SizeGuide from '../components/SizeGuide.jsx';
import { getProduct, products, formatPrice, discountPct, sampleReviews, FREE_SHIPPING_OVER, SHIPPING, forGender } from '../products.js';
import { useStore } from '../store.jsx';
import { NotFound } from './InfoPages.jsx';

const addDays = (n) => { const d = new Date(); d.setDate(d.getDate() + n); return d.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' }); };

export default function ProductPage({ id }) {
  const p = getProduct(id);
  const store = useStore();
  const [imgIdx, setImgIdx] = useState(0);
  const [color, setColor] = useState('');
  const [size, setSize] = useState('');
  const [qty, setQty] = useState(1);
  const [error, setError] = useState('');
  const [guide, setGuide] = useState(false);
  const [zoom, setZoom] = useState(null);

  useEffect(() => {
    if (!p) return;
    setImgIdx(0); setColor(p.colors[0].name); setSize(p.sizes.length === 1 ? p.sizes[0] : ''); setQty(1); setError('');
    store.markViewed(p.id);
  }, [id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!p) return <NotFound />;

  const soldOut = p.stock === 0;
  const userReviews = store.userReviews(p.id);
  const allReviews = [...userReviews, ...sampleReviews(p)];
  const totalCount = p.reviews + userReviews.length;
  const avg = (p.rating * p.reviews + userReviews.reduce((s, r) => s + r.rating, 0)) / totalCount;
  const related = products.filter((x) => x.category === p.category && x.id !== p.id && (p.gender === 'Unisex' || forGender(x, p.gender))).slice(0, 4);
  const filler = products.filter((x) => forGender(x, p.gender === 'Unisex' ? '' : p.gender) && x.category !== p.category && x.id !== p.id);
  const alsoLike = [...related, ...filler].slice(0, 4);
  const recent = store.recent.filter((x) => x !== p.id).map(getProduct).filter(Boolean).slice(0, 4);

  const add = () => {
    if (!size) { setError('Please select a size'); return; }
    store.addToCart(p, size, color, qty);
    store.notify(`${p.name} added to your bag`);
    store.openCart();
  };

  return (
    <>
      <div className="container product-page">
        <nav className="crumbs">
          <a href="#/">Home</a> / {p.gender !== 'Unisex' && <><a href={`#/shop?gender=${p.gender}`}>{p.gender}</a> / </>}<a href={`#/shop?${new URLSearchParams(p.gender !== 'Unisex' ? { gender: p.gender, category: p.category } : { category: p.category })}`}>{p.category}</a> / <span>{p.name}</span>
        </nav>
        <div className="pdp">
          <div className="gallery">
            {p.images.length > 1 && (
              <div className="thumbs">
                {p.images.map((src, i) => (
                  <button key={src} className={`thumb ${i === imgIdx ? 'on' : ''}`} onClick={() => setImgIdx(i)}><ProductImage src={src} alt={`${p.name} view ${i + 1}`} /></button>
                ))}
              </div>
            )}
            <div
              className={`main-img ${zoom ? 'zooming' : ''}`}
              onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); setZoom(`${((e.clientX - r.left) / r.width) * 100}% ${((e.clientY - r.top) / r.height) * 100}%`); }}
              onMouseLeave={() => setZoom(null)}
              style={{ '--origin': zoom || 'center' }}
            >
              <ProductImage src={p.images[imgIdx]} alt={p.name} eager />
              {p.badge && !soldOut && <span className={`tag ${p.badge.toLowerCase()} pdp-tag`}>{p.badge === 'Sale' ? `-${discountPct(p)}%` : p.badge}</span>}
            </div>
          </div>

          <div className="pdp-info">
            <p className="eyebrow">{p.gender} · {p.category}</p>
            <h1>{p.name}</h1>
            <a href="#reviews" onClick={(e) => { e.preventDefault(); document.getElementById('reviews').scrollIntoView({ behavior: 'smooth' }); }} className="rating-link">
              <Stars rating={avg} size={15} /> <span>{avg.toFixed(1)} · {totalCount} reviews</span>
            </a>
            <p className="price big">
              <span className={p.oldPrice ? 'now' : ''}>{formatPrice(p.price)}</span>
              {p.oldPrice && <><s>{formatPrice(p.oldPrice)}</s><span className="save">Save {formatPrice(p.oldPrice - p.price)}</span></>}
            </p>
            <p className="muted small">💵 Pay cash on delivery or by card</p>
            <p className="desc">{p.description}</p>

            <p className="label">Colour: <span className="normal">{color}</span></p>
            <div className="swatches">
              {p.colors.map((c) => (
                <button key={c.name} className={`swatch ${c.name === color ? 'on' : ''}`} style={{ background: c.hex }} onClick={() => { setColor(c.name); if (c.img != null) setImgIdx(c.img); }} aria-label={c.name} title={c.name} />
              ))}
            </div>

            <div className="label-row">
              <p className="label">Size {error && <span className="error">· {error}</span>}</p>
              {p.sizes.length > 1 && <button className="link" onClick={() => setGuide(true)}>Size guide</button>}
            </div>
            <div className={`sizes ${error ? 'shake' : ''}`}>
              {p.sizes.map((s) => (
                <button key={s} className={`size ${s === size ? 'on' : ''}`} disabled={soldOut} onClick={() => { setSize(s); setError(''); }}>{s}</button>
              ))}
            </div>

            <p className={`stock ${soldOut ? 'out' : p.stock <= 5 ? 'low' : ''}`}>
              <span className="stock-dot" />
              {soldOut ? 'Sold out. Check back soon.' : p.stock <= 5 ? `Hurry, only ${p.stock} left in stock` : 'In stock, ready to ship'}
            </p>

            <div className="buy-row">
              <div className="qty">
                <button onClick={() => setQty(Math.max(1, qty - 1))} aria-label="Decrease" disabled={soldOut}>−</button>
                <span>{qty}</span>
                <button onClick={() => setQty(Math.min(p.stock, qty + 1))} aria-label="Increase" disabled={soldOut || qty >= p.stock}>+</button>
              </div>
              <button className="btn wide" onClick={add} disabled={soldOut}>{soldOut ? 'Sold out' : `Add to bag · ${formatPrice(p.price * qty)}`}</button>
              <HeartButton id={p.id} className="heart-lg" />
            </div>

            <ul className="delivery">
              <li>🚚 Delivery all over Morocco: <strong>{addDays(2)} – {addDays(4)}</strong></li>
              <li>↩️ Free returns within 30 days</li>
              <li>{p.price >= FREE_SHIPPING_OVER ? '✅ This item ships free' : `📦 Free delivery from ${formatPrice(FREE_SHIPPING_OVER)}`}</li>
              <li>💵 Cash on delivery available</li>
            </ul>

            <details className="acc" open><summary>Details & fit</summary><ul>{p.details.map((d) => <li key={d}>{d}</li>)}</ul></details>
            <details className="acc"><summary>Materials & care</summary><p>Machine wash cold with similar colours, or follow the care label. Tumble dry low or line dry to extend the life of your garment. We use certified organic or recycled fibres wherever possible.</p></details>
            <details className="acc"><summary>Shipping & returns</summary><p>Standard delivery costs {formatPrice(SHIPPING.standard.price)} (free from {formatPrice(FREE_SHIPPING_OVER)}) and takes 2–4 business days anywhere in Morocco. Express delivery costs {formatPrice(SHIPPING.express.price)} and arrives in 24–48h. Pay by card or cash on delivery. Returns are free within 30 days.</p></details>
          </div>
        </div>

        <Reviews product={p} reviews={allReviews} avg={avg} count={totalCount} onAdd={(r) => { store.addReview(p.id, r); store.notify('Thanks for your review!'); }} />
      </div>

      <ProductRow title="You may also like" products={alsoLike} />
      <ProductRow title="Recently viewed" products={recent} />
      {guide && <SizeGuide product={p} onClose={() => setGuide(false)} />}
    </>
  );
}

function Reviews({ reviews, avg, count, onAdd }) {
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: '', rating: 5, title: '', text: '' });
  const [shown, setShown] = useState(4);
  const submit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.text.trim()) return;
    onAdd({ ...form, rating: +form.rating });
    setForm({ name: '', rating: 5, title: '', text: '' });
    setOpen(false);
  };
  return (
    <section id="reviews" className="reviews">
      <div className="reviews-head">
        <div>
          <h2>Customer reviews</h2>
          <div className="avg"><span className="avg-num">{avg.toFixed(1)}</span><div><Stars rating={avg} size={18} /><p className="muted small">Based on {count} reviews</p></div></div>
        </div>
        <button className="btn ghost" onClick={() => setOpen(!open)}>{open ? 'Cancel' : 'Write a review'}</button>
      </div>

      {open && (
        <form className="review-form" onSubmit={submit}>
          <div className="star-pick" role="radiogroup" aria-label="Your rating">
            {[1, 2, 3, 4, 5].map((n) => (
              <button type="button" key={n} className={n <= form.rating ? 'on' : ''} onClick={() => setForm({ ...form, rating: n })} aria-label={`${n} stars`}>★</button>
            ))}
          </div>
          <div className="two">
            <label className="field"><span>Name</span><input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required /></label>
            <label className="field"><span>Title</span><input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></label>
          </div>
          <label className="field"><span>Your review</span><textarea rows="4" value={form.text} onChange={(e) => setForm({ ...form, text: e.target.value })} required /></label>
          <button className="btn">Submit review</button>
        </form>
      )}

      <div className="review-list">
        {reviews.slice(0, shown).map((r) => (
          <article key={r.id} className="review">
            <div className="review-top"><Stars rating={r.rating} size={13} /><span className="muted small">{r.date}</span></div>
            {r.title && <h4>{r.title}</h4>}
            <p>{r.text}</p>
            <p className="muted small">{r.name} · <span className="verified">✓ Verified buyer</span></p>
          </article>
        ))}
      </div>
      {shown < reviews.length && <button className="link" onClick={() => setShown(shown + 4)}>Show more reviews</button>}
    </section>
  );
}
