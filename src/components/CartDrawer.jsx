import { useEffect } from 'react';
import ProductImage from './ProductImage.jsx';
import { formatPrice, products, FREE_SHIPPING_OVER, imageFor } from '../products.js';
import { useStore } from '../store.jsx';
import { go } from '../router.js';

export default function CartDrawer() {
  const { lines, subtotal, setQty, removeLine, cartOpen, closeCart, addToCart, notify } = useStore();
  const toFree = Math.max(0, FREE_SHIPPING_OVER - subtotal);

  useEffect(() => {
    if (!cartOpen) return;
    const onKey = (e) => e.key === 'Escape' && closeCart();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [cartOpen, closeCart]);

  // Suggest a low-priced accessory not already in the bag.
  const inBag = new Set(lines.map((l) => l.id));
  const upsell = products.filter((p) => p.category === 'Accessories' && p.price < 300 && p.stock > 0 && !inBag.has(p.id)).slice(0, 2);

  return (
    <>
      <div className={`scrim ${cartOpen ? 'show' : ''}`} onClick={closeCart} />
      <aside className={`drawer ${cartOpen ? 'open' : ''}`} aria-hidden={!cartOpen} aria-label="Shopping bag">
        <div className="drawer-head">
          <h2>Your bag {lines.length > 0 && <span className="muted">({lines.reduce((s, l) => s + l.qty, 0)})</span>}</h2>
          <button className="close" onClick={closeCart} aria-label="Close bag">×</button>
        </div>

        {lines.length === 0 ? (
          <div className="drawer-empty">
            <p>Your bag is empty.</p>
            <button className="btn" onClick={() => { closeCart(); go('/shop'); }}>Start shopping</button>
          </div>
        ) : (
          <>
            <div className="ship-bar">
              {toFree > 0 ? <>You’re <strong>{formatPrice(toFree)}</strong> away from free delivery</> : <>🎉 You’ve unlocked <strong>free delivery</strong></>}
              <div className="bar"><span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_OVER) * 100)}%` }} /></div>
            </div>
            <div className="drawer-scroll">
              <ul className="lines">
                {lines.map((l) => (
                  <li key={l.key} className="line">
                    <a href={`#/product/${l.id}`} onClick={closeCart} className="line-img"><ProductImage src={imageFor(l.product, l.color)} alt={l.product.name} /></a>
                    <div className="line-info">
                      <a href={`#/product/${l.id}`} onClick={closeCart} className="line-name">{l.product.name}</a>
                      <p className="muted small">{l.color} · Size {l.size}</p>
                      <div className="qty sm">
                        <button onClick={() => setQty(l.key, l.qty - 1)} aria-label="Decrease">−</button>
                        <span>{l.qty}</span>
                        <button onClick={() => setQty(l.key, l.qty + 1)} disabled={l.qty >= l.product.stock} aria-label="Increase">+</button>
                      </div>
                    </div>
                    <div className="line-right">
                      <p>{formatPrice(l.qty * l.product.price)}</p>
                      <button className="link" onClick={() => removeLine(l.key)}>Remove</button>
                    </div>
                  </li>
                ))}
              </ul>
              {upsell.length > 0 && (
                <div className="upsell">
                  <p className="label">Complete the look</p>
                  {upsell.map((p) => (
                    <div key={p.id} className="upsell-item">
                      <div className="line-img sm"><ProductImage src={p.images[0]} alt={p.name} /></div>
                      <div className="line-info"><p className="line-name">{p.name}</p><p className="muted small">{formatPrice(p.price)}</p></div>
                      <button className="btn small ghost" onClick={() => { addToCart(p, p.sizes[0], p.colors[0].name); notify(`${p.name} added`); }}>Add</button>
                    </div>
                  ))}
                </div>
              )}
            </div>
            <div className="drawer-foot">
              <div className="row"><span>Subtotal</span><strong>{formatPrice(subtotal)}</strong></div>
              <p className="muted small">Delivery and promo codes are applied at checkout. Cash on delivery available.</p>
              <button className="btn wide" onClick={() => { closeCart(); go('/checkout'); }}>Checkout</button>
              <button className="link center" onClick={closeCart}>Continue shopping</button>
            </div>
          </>
        )}
      </aside>
    </>
  );
}
