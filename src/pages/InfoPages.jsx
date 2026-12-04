import { useState } from 'react';
import ProductImage from '../components/ProductImage.jsx';
import { SITE_IMAGES } from '../products.js';

export function About() {
  return (
    <div className="about">
      <section className="about-hero"><ProductImage src={SITE_IMAGES.store} alt="Our store" /><div className="hero-shade" /><h1>Our story</h1></section>
      <div className="container narrow simple-page">
        <p className="lede-dark">Threadline started with a simple idea: make the clothes we actually wanted to wear every day, and make them properly.</p>
        <p>We work with a small group of family-run workshops in Morocco, Portugal and Italy. We visit every one of them, pay fair wages, and use organic, recycled or responsibly sourced materials wherever we can.</p>
        <div className="stats">
          <div><strong>92%</strong><span>organic or recycled fibres</span></div>
          <div><strong>12</strong><span>partner workshops</span></div>
          <div><strong>20k+</strong><span>happy customers</span></div>
        </div>
        <p>Fewer, better things, built to last. That’s it. Thanks for being here.</p>
        <a className="btn" href="#/shop">Shop the collection</a>
      </div>
    </div>
  );
}

export function Contact() {
  const [sent, setSent] = useState(false);
  return (
    <div className="container simple-page narrow">
      <h1>Contact us</h1>
      <p className="muted">We reply within one business day. For order questions, include your order number.</p>
      <div className="contact-grid">
        {sent ? (
          <div className="confirm-box"><div className="check">✓</div><p>Thanks! Your message has been sent.</p></div>
        ) : (
          <form onSubmit={(e) => { e.preventDefault(); setSent(true); }}>
            <div className="two">
              <label className="field"><span>Name</span><input required /></label>
              <label className="field"><span>Email</span><input type="email" required /></label>
            </div>
            <label className="field"><span>Order number (optional)</span><input placeholder="TL-123456" /></label>
            <label className="field"><span>Message</span><textarea rows="5" required /></label>
            <button className="btn">Send message</button>
          </form>
        )}
        <div className="contact-info">
          <p className="label">Email</p><p>hello@threadline.example</p>
          <p className="label">WhatsApp</p><p>+212 6 00 00 00 00</p>
          <p className="label">Hours</p><p>Mon–Sat, 9h–19h</p>
          <p className="label">Showroom</p><p>Threadline<br />Boulevard Example<br />Casablanca</p>
        </div>
      </div>
    </div>
  );
}

const FAQS = [
  ['How much is delivery?', 'Standard delivery anywhere in Morocco costs 35 MAD and is free from 500 MAD. Express delivery (24–48h) costs 60 MAD.'],
  ['How long does delivery take?', 'Standard orders arrive in 2–4 business days, express orders in 24–48h. Our courier will call you before delivering.'],
  ['Can I pay cash on delivery?', 'Yes! Choose “Cash on delivery” at checkout and pay the courier in cash when your order arrives. You can also pay by card.'],
  ['What is your return policy?', 'Returns are free within 30 days of delivery. Items must be unworn with tags attached. Refunds are issued to your original payment method within 5 days of us receiving the return.'],
  ['How do I find my size?', 'Each product page has a size guide with body measurements. If you’re between sizes, we recommend sizing up for a relaxed fit.'],
  ['Do you deliver to every city?', 'We deliver to all cities in Morocco, including Casablanca, Rabat, Marrakech, Fès, Tanger, Agadir, Oujda and Laâyoune.'],
  ['How do I care for my clothes?', 'Wash cold, inside out, and line dry where possible. It keeps colours rich and fabrics soft for longer. Care details are on every product page.'],
];

export function Faq() {
  return (
    <div className="container simple-page narrow">
      <h1>Help & FAQ</h1>
      <p className="muted">Can’t find what you need? <a href="#/contact">Contact us</a>.</p>
      <div className="faq">
        {FAQS.map(([q, a]) => <details key={q} className="acc"><summary>{q}</summary><p>{a}</p></details>)}
      </div>
    </div>
  );
}

export function NotFound() {
  return (
    <div className="container simple-page empty">
      <h1>Page not found</h1>
      <p className="muted">The page you’re looking for doesn’t exist.</p>
      <a className="btn" href="#/">Go home</a>
    </div>
  );
}
