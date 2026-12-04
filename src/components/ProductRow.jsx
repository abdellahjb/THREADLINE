import ProductCard from './ProductCard.jsx';

export default function ProductRow({ title, products, link, linkLabel = 'View all' }) {
  if (!products.length) return null;
  return (
    <section className="row-section container">
      <div className="section-head">
        <h2>{title}</h2>
        {link && <a className="arrow-link" href={link}>{linkLabel} →</a>}
      </div>
      <div className="grid four">
        {products.map((p) => <ProductCard key={p.id} product={p} />)}
      </div>
    </section>
  );
}
