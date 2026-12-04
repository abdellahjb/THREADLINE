import ProductCard from '../components/ProductCard.jsx';
import { getProduct } from '../products.js';
import { useStore } from '../store.jsx';

export default function Wishlist() {
  const { wishlist } = useStore();
  const items = wishlist.map(getProduct).filter(Boolean);
  return (
    <div className="container simple-page">
      <h1>Wishlist</h1>
      {items.length ? (
        <>
          <p className="muted">{items.length} saved {items.length === 1 ? 'item' : 'items'}. Saved on this device.</p>
          <div className="grid four spaced">{items.map((p) => <ProductCard key={p.id} product={p} />)}</div>
        </>
      ) : (
        <div className="empty">
          <p className="big-icon">♡</p>
          <h3>Nothing saved yet</h3>
          <p className="muted">Tap the heart on any product to save it for later.</p>
          <a className="btn" href="#/shop">Browse products</a>
        </div>
      )}
    </div>
  );
}
