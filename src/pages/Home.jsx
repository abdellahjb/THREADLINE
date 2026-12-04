import ProductImage from '../components/ProductImage.jsx';
import ProductRow from '../components/ProductRow.jsx';
import { products, SITE_IMAGES, getProduct } from '../products.js';
import { useStore } from '../store.jsx';

const TILES = [
  { label: 'Women', href: '#/shop?gender=Women', img: SITE_IMAGES.women },
  { label: 'Men', href: '#/shop?gender=Men', img: SITE_IMAGES.men },
  { label: 'Shoes', href: '#/shop?category=Shoes', img: SITE_IMAGES.shoes },
  { label: 'Bags', href: '#/shop?category=Bags', img: SITE_IMAGES.bags },
  { label: 'Accessories', href: '#/shop?category=Accessories', img: SITE_IMAGES.accessories },
];

const CAT_LINKS = [
  ['Dresses', 'gender=Women&category=Dresses+%26+Skirts', 44], ['Women’s jackets', 'gender=Women&category=Jackets+%26+Coats', 28],
  ['Jeans', 'category=Pants+%26+Jeans', 35], ['Shirts', 'gender=Men&category=Shirts+%26+Blouses', 9],
  ['T-shirts', 'category=T-Shirts', 1], ['Men’s jackets', 'gender=Men&category=Jackets+%26+Coats', 22],
];

const QUOTES = [
  { text: 'The quality is unreal for the price. My hoodie has been washed 50 times and still looks new.', name: 'Salma, Casablanca' },
  { text: 'Delivered to Marrakech in two days and I paid cash at the door. Super easy, I’ll order again.', name: 'Youssef, Marrakech' },
  { text: 'Exchanged a size with zero hassle and had the new one quickly. Customer for life.', name: 'Imane, Rabat' },
];

export default function Home() {
  const { recent } = useStore();
  const newIn = products.filter((p) => p.badge === 'New').slice(0, 8);
  const best = products.filter((p) => p.badge === 'Bestseller').slice(0, 8);
  const recentProducts = recent.map(getProduct).filter(Boolean).slice(0, 4);

  return (
    <>
      <section className="hero">
        <ProductImage src={SITE_IMAGES.hero} alt="" className="hero-img" eager />
        <div className="hero-shade" />
        <div className="container hero-copy">
          <p className="eyebrow light">Winter 2026 collection</p>
          <h1>Clothes made to be <em>worn in</em>, not worn out.</h1>
          <p className="lede">Organic cotton, honest linen and real leather, cut in relaxed shapes you’ll reach for every day.</p>
          <div className="hero-actions">
            <a className="btn light" href="#/shop">Shop the collection</a>
            <a className="btn outline-light" href="#/shop?sale=1">Shop the sale</a>
          </div>
        </div>
      </section>

      <section className="usp-bar">
        <div className="container usp">
          <span>🚚 Free delivery from 500 MAD</span><span>💵 Cash on delivery</span><span>↩️ Free 30-day returns</span><span>🔒 Secure payment</span>
        </div>
      </section>

      <section className="container tiles-section">
        <div className="tiles">
          {TILES.map((t) => (
            <a key={t.label} href={t.href} className="tile">
              <ProductImage src={t.img} alt={t.label} />
              <span className="tile-label">{t.label} <span>→</span></span>
            </a>
          ))}
        </div>
      </section>

      <ProductRow title="New arrivals" products={newIn} link="#/shop?sort=new" />

      <section className="container cat-links-section">
        <h2>Shop by category</h2>
        <div className="cat-links">
          {CAT_LINKS.map(([label, q, id]) => (
            <a key={label} href={`#/shop?${q}`} className="cat-link">
              <ProductImage src={getProduct(id)?.images[0]} alt={label} />
              <span>{label}</span>
            </a>
          ))}
        </div>
      </section>

      <section className="container promo">
        <ProductImage src={SITE_IMAGES.promo} alt="" className="promo-img" />
        <div className="promo-copy">
          <p className="eyebrow light">Winter sale</p>
          <h2>Up to 25% off jackets, knits & more</h2>
          <p>Limited stock. Once it’s gone, it’s gone.</p>
          <a className="btn light" href="#/shop?sale=1">Shop the sale</a>
        </div>
      </section>

      <ProductRow title="Bestsellers" products={best} link="#/shop?sort=popular" />

      <section className="quotes-section">
        <div className="container">
          <h2 className="center">Loved by 20 000+ customers across Morocco</h2>
          <div className="quotes">
            {QUOTES.map((q) => (
              <figure key={q.name} className="quote">
                <div className="stars static">★★★★★</div>
                <blockquote>“{q.text}”</blockquote>
                <figcaption>{q.name}</figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <ProductRow title="Recently viewed" products={recentProducts} />
    </>
  );
}
