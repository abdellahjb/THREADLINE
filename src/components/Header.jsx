import { useEffect, useState } from 'react';
import { useStore } from '../store.jsx';
import { go } from '../router.js';
import { CATEGORIES, products, forGender, SITE_IMAGES } from '../products.js';
import ProductImage from './ProductImage.jsx';

const shopLink = (q) => `#/shop?${new URLSearchParams(q)}`;
const catsFor = (g) => CATEGORIES.filter((c) => products.some((p) => p.category === c && forGender(p, g)));

const MESSAGES = ['Free delivery all over Morocco from 500 MAD', 'Cash on delivery available 💵', 'New customers: 10% off with code WELCOME10', 'Free returns within 30 days'];

function MegaMenu({ gender, image }) {
  return (
    <div className="mega">
      <div className="container mega-inner">
        <div>
          <p className="label">Shop {gender}</p>
          <ul>
            <li><a href={shopLink({ gender })}>All {gender.toLowerCase()}’s</a></li>
            <li><a href={shopLink({ gender, sort: 'new' })}>New in</a></li>
            <li><a href={shopLink({ gender, sale: 1 })} className="sale-link">Sale</a></li>
          </ul>
        </div>
        <div>
          <p className="label">Categories</p>
          <ul className="cols">
            {catsFor(gender).map((c) => <li key={c}><a href={shopLink({ gender, category: c })}>{c}</a></li>)}
          </ul>
        </div>
        <a className="mega-img" href={shopLink({ gender })}>
          <ProductImage src={image} alt={gender} />
          <span>Shop {gender} →</span>
        </a>
      </div>
    </div>
  );
}

export default function Header({ section, params }) {
  const { count, wishlist, openCart } = useStore();
  const [q, setQ] = useState(params.get('q') || '');
  const [menu, setMenu] = useState(false);
  const [msg, setMsg] = useState(0);
  const [mobileGroup, setMobileGroup] = useState('');
  const [megaClosed, setMegaClosed] = useState(false); // hide the dropdown right after a link in it is used

  useEffect(() => { setQ(params.get('q') || ''); setMenu(false); setMegaClosed(true); }, [params.toString(), section]);
  useEffect(() => { const t = setInterval(() => setMsg((m) => (m + 1) % MESSAGES.length), 4000); return () => clearInterval(t); }, []);

  const submit = (e) => { e.preventDefault(); go(`/shop${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`); };
  const g = section === 'shop' ? params.get('gender') : null;
  const cat = section === 'shop' ? params.get('category') : null;
  const isSale = section === 'shop' && params.get('sale') === '1' && !g;

  return (
    <>
      <div className="announce" aria-live="polite">{MESSAGES[msg]}</div>
      <header className="header">
        <div className="container header-inner">
          <button className="icon-btn menu-btn" onClick={() => setMenu(!menu)} aria-label="Menu" aria-expanded={menu}>
            <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d={menu ? 'M6 6l12 12M18 6 6 18' : 'M4 7h16M4 12h16M4 17h16'} /></svg>
          </button>
          <a className="logo" href="#/">THREADLINE</a>

          {/* Desktop navigation */}
          <nav className="nav desktop">
            <a href="#/shop?sort=new" className={section === 'shop' && params.get('sort') === 'new' && !g ? 'active' : ''}>New in</a>
            {['Women', 'Men'].map((gender) => (
              <div key={gender} className={`has-mega ${megaClosed ? 'closed' : ''}`} onMouseEnter={() => setMegaClosed(false)}>
                <a href={shopLink({ gender })} className={g === gender ? 'active' : ''}>{gender}</a>
                <MegaMenu gender={gender} image={gender === 'Women' ? SITE_IMAGES.women : SITE_IMAGES.men} />
              </div>
            ))}
            {['Shoes', 'Bags', 'Accessories'].map((c) => (
              <a key={c} href={shopLink({ category: c })} className={cat === c && !g ? 'active' : ''}>{c}</a>
            ))}
            <a href="#/shop?sale=1" className={`sale-link ${isSale ? 'active' : ''}`}>Sale</a>
          </nav>

          {/* Mobile navigation */}
          <nav className={`nav mobile ${menu ? 'open' : ''}`}>
            <form className="search" onSubmit={submit} role="search">
              <input type="search" placeholder="Search products" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
            </form>
            <a href="#/shop?sort=new">New in</a>
            {['Women', 'Men'].map((gender) => (
              <div key={gender}>
                <button className="mobile-group" onClick={() => setMobileGroup(mobileGroup === gender ? '' : gender)} aria-expanded={mobileGroup === gender}>
                  {gender} <span>{mobileGroup === gender ? '−' : '+'}</span>
                </button>
                {mobileGroup === gender && (
                  <div className="mobile-sub">
                    <a href={shopLink({ gender })}>All {gender.toLowerCase()}’s</a>
                    {catsFor(gender).map((c) => <a key={c} href={shopLink({ gender, category: c })}>{c}</a>)}
                  </div>
                )}
              </div>
            ))}
            {['Shoes', 'Bags', 'Accessories'].map((c) => <a key={c} href={shopLink({ category: c })}>{c}</a>)}
            <a href="#/shop?sale=1" className="sale-link">Sale</a>
            <a href="#/about">About</a>
            <a href="#/faq">Help & FAQ</a>
          </nav>

          <div className="header-actions">
            <form className="search" onSubmit={submit} role="search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg>
              <input type="search" placeholder="Search" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search products" />
            </form>
            <a className="icon-btn" href="#/orders" aria-label="My orders">
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>
            </a>
            <a className="icon-btn" href="#/wishlist" aria-label={`Wishlist, ${wishlist.length} items`}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
              {wishlist.length > 0 && <span className="badge-count">{wishlist.length}</span>}
            </a>
            <button className="icon-btn" onClick={openCart} aria-label={`Bag, ${count} items`}>
              <svg width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M6 7h12l1 14H5L6 7Z" /><path d="M9 7a3 3 0 0 1 6 0" /></svg>
              {count > 0 && <span className="badge-count">{count}</span>}
            </button>
          </div>
        </div>
      </header>
    </>
  );
}
