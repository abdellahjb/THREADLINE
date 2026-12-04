import ProductImage from './ProductImage.jsx';
import HeartButton from './HeartButton.jsx';
import Stars from './Stars.jsx';
import { formatPrice, discountPct } from '../products.js';

export default function ProductCard({ product: p }) {
  const soldOut = p.stock === 0;
  return (
    <article className={`card ${soldOut ? 'soldout' : ''}`}>
      <a href={`#/product/${p.id}`} className="card-media">
        <ProductImage src={p.images[0]} alt={p.name} />
        {p.images[1] && <ProductImage src={p.images[1]} alt="" className="alt" />}
        <div className="card-tags">
          {soldOut ? <span className="tag dark">Sold out</span> : p.badge && <span className={`tag ${p.badge.toLowerCase()}`}>{p.badge === 'Sale' ? `-${discountPct(p)}%` : p.badge}</span>}
        </div>
        <HeartButton id={p.id} className="card-heart" />
        {!soldOut && p.stock <= 5 && <span className="low">Only {p.stock} left</span>}
        <span className="quick">View product</span>
      </a>
      <div className="card-body">
        <a href={`#/product/${p.id}`} className="card-name">{p.name}</a>
        <Stars rating={p.rating} count={p.reviews} size={12} />
        <p className="price">
          <span className={p.oldPrice ? 'now' : ''}>{formatPrice(p.price)}</span>
          {p.oldPrice && <s>{formatPrice(p.oldPrice)}</s>}
        </p>
        <div className="dots">
          {p.colors.map((c) => <span key={c.name} className="dot" style={{ background: c.hex }} title={c.name} />)}
        </div>
      </div>
    </article>
  );
}
