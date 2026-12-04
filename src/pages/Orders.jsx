import ProductImage from '../components/ProductImage.jsx';
import { formatPrice, getProduct, imageFor } from '../products.js';
import { useStore } from '../store.jsx';

export default function Orders({ highlight }) {
  const { orders } = useStore();
  const justPlaced = highlight && orders.find((o) => o.id === highlight);

  return (
    <div className="container simple-page narrow">
      {justPlaced && (
        <div className="confirm-box">
          <div className="check">✓</div>
          <div>
            <h1>Thank you, {justPlaced.address.name.split(' ')[0]}!</h1>
            <p>Your order <strong>{justPlaced.id}</strong> is confirmed. {justPlaced.payment === 'cod' ? <>Please have <strong>{formatPrice(justPlaced.total)}</strong> in cash ready for the courier. </> : null}We’ll call you on {justPlaced.phone} before delivery.</p>
          </div>
        </div>
      )}
      <h1 className={justPlaced ? 'h2' : ''}>{justPlaced ? 'Your orders' : 'My orders'}</h1>
      {!orders.length ? (
        <div className="empty">
          <h3>No orders yet</h3>
          <p className="muted">When you place an order it will show up here.</p>
          <a className="btn" href="#/shop">Start shopping</a>
        </div>
      ) : (
        orders.map((o) => (
          <article key={o.id} className={`order ${o.id === highlight ? 'hl' : ''}`}>
            <div className="order-head">
              <div><p className="label">Order</p><p>{o.id}</p></div>
              <div><p className="label">Placed</p><p>{new Date(o.date).toLocaleDateString()}</p></div>
              <div><p className="label">Total</p><p>{formatPrice(o.total)}</p></div>
              <span className="status">Processing</span>
            </div>
            <ul className="order-items">
              {o.items.map((it) => {
                const p = getProduct(it.id);
                return (
                  <li key={it.key}>
                    <div className="line-img sm"><ProductImage src={imageFor(p, it.color)} alt={it.name} /></div>
                    <div><p className="line-name">{it.name}</p><p className="muted small">{it.color} · Size {it.size} · Qty {it.qty}</p></div>
                    <p>{formatPrice(it.price * it.qty)}</p>
                  </li>
                );
              })}
            </ul>
            <p className="muted small">Ship to: {o.address.name}, {o.address.address}, {o.address.city} {o.address.zip}, {o.address.country} · {o.shippingLabel} · {o.paymentLabel || 'Card'}</p>
          </article>
        ))
      )}
    </div>
  );
}
