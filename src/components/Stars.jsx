export default function Stars({ rating, count, size = 14 }) {
  return (
    <span className="stars-wrap" title={`${rating.toFixed(1)} out of 5`}>
      <span className="stars" style={{ '--pct': `${(rating / 5) * 100}%`, fontSize: size }} aria-hidden="true">★★★★★</span>
      <span className="sr-only">{rating.toFixed(1)} out of 5 stars</span>
      {count != null && <span className="stars-count">({count})</span>}
    </span>
  );
}
