import { useState } from 'react';
import ProductImage from '../components/ProductImage.jsx';
import { formatPrice, PROMO_CODES, SHIPPING, PAYMENT_METHODS, CITIES, imageFor } from '../products.js';
import { useStore } from '../store.jsx';
import { go } from '../router.js';

const EMPTY = { email: '', name: '', address: '', city: '', zip: '', country: 'Morocco', phone: '', card: '', expiry: '', cvc: '' };

const fmtCard = (v) => v.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim();
const fmtExpiry = (v) => { const d = v.replace(/\D/g, '').slice(0, 4); return d.length > 2 ? `${d.slice(0, 2)}/${d.slice(2)}` : d; };

export default function Checkout() {
  const { lines, pricing, placeOrder } = useStore();
  const [form, setForm] = useState(EMPTY);
  const [errors, setErrors] = useState({});
  const [method, setMethod] = useState('standard');
  const [payment, setPayment] = useState('cod');
  const [codeInput, setCodeInput] = useState('');
  const [code, setCode] = useState('');
  const [codeMsg, setCodeMsg] = useState('');
  const [placing, setPlacing] = useState(false);

  const totals = pricing(method, code);

  if (!lines.length) {
    return (
      <div className="container simple-page empty">
        <h1>Your bag is empty</h1>
        <p className="muted">Add something you love, then come back to check out.</p>
        <a className="btn" href="#/shop">Back to shop</a>
      </div>
    );
  }

  const set = (k, f = (x) => x) => (e) => setForm({ ...form, [k]: f(e.target.value) });

  const applyCode = (e) => {
    e.preventDefault();
    const c = codeInput.trim().toUpperCase();
    const promo = PROMO_CODES[c];
    if (!promo) { setCode(''); setCodeMsg('That code isn’t valid'); return; }
    if (promo.min && totals.subtotal < promo.min) { setCode(''); setCodeMsg(`${c} needs a subtotal of ${formatPrice(promo.min)}`); return; }
    setCode(c); setCodeMsg(`${c} applied: ${promo.label}`);
  };

  const validate = () => {
    const e = {};
    if (!/^\S+@\S+\.\S+$/.test(form.email)) e.email = 'Enter a valid email';
    ['name', 'address', 'city'].forEach((k) => { if (!form[k].trim()) e[k] = 'Required'; });
    // Moroccan mobile: 06/07 + 8 digits, or +212 6/7 + 8 digits
    if (!/^(\+212|0)[5-7]\d{8}$/.test(form.phone.replace(/[\s.-]/g, ''))) e.phone = 'e.g. 06 12 34 56 78';
    if (payment === 'card') {
      if (form.card.replace(/\s/g, '').length < 15) e.card = 'Enter a valid card number';
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(form.expiry)) e.expiry = 'MM/YY';
      if (!/^\d{3,4}$/.test(form.cvc)) e.cvc = '3–4 digits';
    }
    return e;
  };

  const submit = (ev) => {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) { document.querySelector('.field.bad input')?.focus(); return; }
    setPlacing(true);
    // DEMO ONLY: no payment is taken. Connect Stripe/PayPal before selling for real.
    setTimeout(() => {
      const id = 'TL-' + Math.floor(100000 + Math.random() * 900000);
      placeOrder({
        id, date: new Date().toISOString(), email: form.email, phone: form.phone,
        payment, paymentLabel: PAYMENT_METHODS[payment],
        address: { name: form.name, address: form.address, city: form.city, zip: form.zip, country: form.country },
        shippingLabel: SHIPPING[method].label,
        items: lines.map((l) => ({ key: l.key, id: l.id, name: l.product.name, size: l.size, color: l.color, qty: l.qty, price: l.product.price })),
        ...totals, code,
      });
      go(`/orders/${id}`);
    }, 900);
  };

  const field = (k, label, props = {}, fmt) => (
    <label className={`field ${errors[k] ? 'bad' : ''}`}>
      <span>{label}{errors[k] && <em> · {errors[k]}</em>}</span>
      <input value={form[k]} onChange={set(k, fmt)} {...props} />
    </label>
  );

  return (
    <div className="container checkout">
      <a className="link back" href="#/shop">← Continue shopping</a>
      <div className="checkout-grid">
        <form onSubmit={submit} noValidate>
          <section className="co-step">
            <h2><span className="step">1</span> Contact</h2>
            {field('email', 'Email', { type: 'email', autoComplete: 'email' })}
            {field('phone', 'Mobile phone (for the courier)', { type: 'tel', autoComplete: 'tel', placeholder: '06 12 34 56 78' })}
          </section>
          <section className="co-step">
            <h2><span className="step">2</span> Shipping address</h2>
            {field('name', 'Full name', { autoComplete: 'name' })}
            {field('address', 'Street address', { autoComplete: 'street-address' })}
            <div className="two">
              {field('city', 'City', { autoComplete: 'address-level2', list: 'ma-cities', placeholder: 'Casablanca' })}
              {field('zip', 'Postal code (optional)', { autoComplete: 'postal-code', inputMode: 'numeric' })}
            </div>
            <datalist id="ma-cities">{CITIES.map((c) => <option key={c} value={c} />)}</datalist>
            <p className="muted small">🇲🇦 We currently deliver within Morocco.</p>
          </section>
          <section className="co-step">
            <h2><span className="step">3</span> Delivery</h2>
            {Object.entries(SHIPPING).map(([k, m]) => {
              const price = pricing(k, code).shipping;
              return (
                <label key={k} className={`radio-card ${method === k ? 'on' : ''}`}>
                  <input type="radio" name="ship" checked={method === k} onChange={() => setMethod(k)} />
                  <span>{m.label}</span>
                  <strong>{price ? formatPrice(price) : 'Free'}</strong>
                </label>
              );
            })}
          </section>
          <section className="co-step">
            <h2><span className="step">4</span> Payment</h2>
            {Object.entries(PAYMENT_METHODS).map(([k, label]) => (
              <label key={k} className={`radio-card ${payment === k ? 'on' : ''}`}>
                <input type="radio" name="pay" checked={payment === k} onChange={() => setPayment(k)} />
                <span>{k === 'cod' ? '💵 ' : '💳 '}{label}</span>
                <small className="muted">{k === 'cod' ? 'Pay the courier in cash' : 'Visa, Mastercard, CMI'}</small>
              </label>
            ))}
            {payment === 'cod' ? (
              <p className="cod-note">You’ll pay <strong>{formatPrice(totals.total)}</strong> in cash when your order arrives. Our courier will call you before delivery.</p>
            ) : (
              <>
                <p className="demo-note">Demo store: no real payment is taken. Connect a payment provider (e.g. CMI, Stripe or PayPal) before selling for real.</p>
                {field('card', 'Card number', { inputMode: 'numeric', placeholder: '1234 5678 9012 3456', autoComplete: 'cc-number' }, fmtCard)}
                <div className="two">
                  {field('expiry', 'Expiry', { inputMode: 'numeric', placeholder: 'MM/YY', autoComplete: 'cc-exp' }, fmtExpiry)}
                  {field('cvc', 'CVC', { inputMode: 'numeric', placeholder: '123', autoComplete: 'cc-csc' }, (v) => v.replace(/\D/g, '').slice(0, 4))}
                </div>
              </>
            )}
          </section>
          <button className="btn wide big-btn" type="submit" disabled={placing}>{placing ? 'Placing order…' : `${payment === 'cod' ? 'Confirm order' : 'Pay'} · ${formatPrice(totals.total)}`}</button>
          <p className="muted small center">🔒 Your details are encrypted and secure.</p>
        </form>

        <aside className="summary">
          <h2>Order summary</h2>
          <ul className="lines">
            {lines.map((l) => (
              <li key={l.key} className="line">
                <div className="line-img sm"><ProductImage src={imageFor(l.product, l.color)} alt={l.product.name} /><span className="qty-pill">{l.qty}</span></div>
                <div className="line-info"><p className="line-name">{l.product.name}</p><p className="muted small">{l.color} · Size {l.size}</p></div>
                <div className="line-right"><p>{formatPrice(l.qty * l.product.price)}</p></div>
              </li>
            ))}
          </ul>
          <form className="promo-form" onSubmit={applyCode}>
            <input placeholder="Discount code" value={codeInput} onChange={(e) => setCodeInput(e.target.value)} aria-label="Discount code" />
            <button className="btn small">Apply</button>
          </form>
          {codeMsg && <p className={`small ${code ? 'ok' : 'error'}`}>{codeMsg}</p>}
          <p className="muted small hint">Try WELCOME10, SAVE20 or FREESHIP</p>
          <div className="row"><span>Subtotal</span><span>{formatPrice(totals.subtotal)}</span></div>
          {totals.discount > 0 && <div className="row ok"><span>Discount ({code})</span><span>−{formatPrice(totals.discount)}</span></div>}
          <div className="row"><span>Delivery</span><span>{totals.shipping ? formatPrice(totals.shipping) : 'Free'}</span></div>
          <div className="row total"><span>Total</span><strong>{formatPrice(totals.total)}</strong></div>
        </aside>
      </div>
    </div>
  );
}
