import { useState } from 'react';
import ProductImage from './ProductImage.jsx';
import { formatPrice } from '../products.js';
import { useCart } from '../CartContext.jsx';

const empty = { email: '', name: '', address: '', city: '', zip: '', country: 'United States', card: '', expiry: '', cvc: '' };

export default function Checkout({ onBack }) {
  const { items, subtotal, shipping, total, clear } = useCart();
  const [form, setForm] = useState(empty);
  const [errors, setErrors] = useState({});
  const [order, setOrder] = useState(null);

  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    ['name', 'address', 'city', 'zip'].forEach((k) => { if (!form[k].trim()) e[k] = 'Required'; });
    if (form.card.replace(/\s/g, '').length < 12) e.card = 'Enter a card number';
    if (!/^\d{2}\/\d{2}$/.test(form.expiry)) e.expiry = 'MM/YY';
    if (!/^\d{3,4}$/.test(form.cvc)) e.cvc = '3–4 digits';
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    // DEMO ONLY: no payment is taken here. Connect Stripe/PayPal/etc. to charge real cards.
    setOrder({ id: 'TL-' + Math.floor(100000 + Math.random() * 900000), total, email: form.email });
    clear();
  };

  if (order) {
    return (
      <main className="container confirm">
        <div className="check">✓</div>
        <h1>Thank you for your order!</h1>
        <p>Order <strong>{order.id}</strong> · {formatPrice(order.total)}</p>
        <p className="muted">A confirmation would be sent to {order.email}.</p>
        <button className="btn" onClick={onBack}>Continue shopping</button>
      </main>
    );
  }

  if (!items.length) {
    return (
      <main className="container confirm">
        <h1>Your bag is empty</h1>
        <button className="btn" onClick={onBack}>Back to shop</button>
      </main>
    );
  }

  const field = (k, label, props = {}) => (
    <label className={`field ${errors[k] ? 'bad' : ''}`}>
      <span>{label}{errors[k] && <em> — {errors[k]}</em>}</span>
      <input value={form[k]} onChange={set(k)} {...props} />
    </label>
  );

  return (
    <main className="container checkout">
      <button className="link back" onClick={onBack}>← Back to shop</button>
      <div className="checkout-grid">
        <form onSubmit={submit} noValidate>
          <h2>Contact</h2>
          {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
          <h2>Shipping address</h2>
          {field('name', 'Full name', { autoComplete: 'name' })}
          {field('address', 'Address', { autoComplete: 'street-address' })}
          <div className="two">
            {field('city', 'City', { autoComplete: 'address-level2' })}
            {field('zip', 'Postal code', { autoComplete: 'postal-code' })}
          </div>
          <label className="field">
            <span>Country</span>
            <select value={form.country} onChange={set('country')}>
              {['United States', 'Canada', 'United Kingdom', 'Morocco', 'France', 'Germany', 'Australia'].map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <h2>Payment</h2>
          <p className="demo-note">Demo checkout — no real payment is taken. Connect a payment provider before going live.</p>
          {field('card', 'Card number', { inputMode: 'numeric', placeholder: '4242 4242 4242 4242', autoComplete: 'cc-number' })}
          <div className="two">
            {field('expiry', 'Expiry', { placeholder: 'MM/YY', autoComplete: 'cc-exp' })}
            {field('cvc', 'CVC', { inputMode: 'numeric', autoComplete: 'cc-csc' })}
          </div>
          <button className="btn wide" type="submit">Place order · {formatPrice(total)}</button>
        </form>

        <aside className="summary">
          <h2>Order summary</h2>
          <ul className="lines">
            {items.map((l) => (
              <li key={l.key} className="line">
                <div className="line-img"><ProductImage product={l.product} color={l.color} /><span className="qty-pill">{l.qty}</span></div>
                <div className="line-info">
                  <p className="line-name">{l.product.name}</p>
                  <p className="muted small">Size {l.size}</p>
                </div>
                <div className="line-right"><p>{formatPrice(l.qty * l.product.price)}</p></div>
              </li>
            ))}
          </ul>
          <div className="row"><span>Subtotal</span><span>{formatPrice(subtotal)}</span></div>
          <div className="row"><span>Shipping</span><span>{shipping ? formatPrice(shipping) : 'Free'}</span></div>
          <div className="row total"><span>Total</span><strong>{formatPrice(total)}</strong></div>
        </aside>
      </div>
    </main>
  );
}
