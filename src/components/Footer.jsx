import { useState } from 'react';

export default function Footer() {
  const [email, setEmail] = useState('');
  const [joined, setJoined] = useState(false);
  return (
    <footer className="footer">
      <div className="newsletter container">
        <div>
          <h2>Get 10% off your first order</h2>
          <p className="muted">Join the list for new drops, restocks and members-only sales.</p>
        </div>
        {joined ? (
          <p className="joined">You’re in! Use code <strong>WELCOME10</strong> at checkout.</p>
        ) : (
          <form className="news" onSubmit={(e) => { e.preventDefault(); if (/^\S+@\S+\.\S+$/.test(email)) setJoined(true); }}>
            <input type="email" placeholder="Your email address" value={email} onChange={(e) => setEmail(e.target.value)} aria-label="Email" required />
            <button className="btn">Sign up</button>
          </form>
        )}
      </div>
      <div className="container footer-inner">
        <div>
          <p className="logo light">THREADLINE</p>
          <p className="muted">Everyday clothing, made responsibly. Delivered all over Morocco.</p>
          <div className="socials">
            {['Instagram', 'TikTok', 'Pinterest'].map((s) => <a key={s} href="#/" onClick={(e) => e.preventDefault()}>{s}</a>)}
          </div>
        </div>
        <div>
          <p className="label">Shop</p>
          <ul>
            <li><a href="#/shop?sort=new">New in</a></li>
            <li><a href="#/shop?category=Bags">Bags</a></li>
            <li><a href="#/shop?gender=Women">Women</a></li>
            <li><a href="#/shop?gender=Men">Men</a></li>
            <li><a href="#/shop?sale=1">Sale</a></li>
          </ul>
        </div>
        <div>
          <p className="label">Help</p>
          <ul>
            <li><a href="#/faq">FAQ & shipping</a></li>
            <li><a href="#/orders">My orders</a></li>
            <li><a href="#/contact">Contact us</a></li>
          </ul>
        </div>
        <div>
          <p className="label">Company</p>
          <ul>
            <li><a href="#/about">About us</a></li>
            <li><a href="#/wishlist">Wishlist</a></li>
          </ul>
        </div>
      </div>
      <div className="container copyright">
        <span>© {new Date().getFullYear()} Threadline. All rights reserved.</span>
        <span className="pay">Cash on delivery · VISA · Mastercard · CMI</span>
      </div>
    </footer>
  );
}
