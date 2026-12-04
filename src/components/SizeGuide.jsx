import { useEffect } from 'react';

const TABLES = {
  tops: { head: ['Size', 'Chest (cm)', 'Waist (cm)', 'EU'], rows: [['XS', '82–86', '68–72', '34'], ['S', '88–92', '74–78', '36'], ['M', '96–100', '80–84', '38–40'], ['L', '104–108', '88–92', '42'], ['XL', '112–116', '96–100', '44'], ['XXL', '120–124', '104–108', '46']] },
  waist: { head: ['Size', 'Waist (cm)', 'Hip (cm)', 'Inseam (cm)'], rows: [['28', '71–73', '88', '81'], ['30', '76–78', '93', '81'], ['32', '81–83', '98', '81'], ['34', '86–88', '103', '81'], ['36', '91–93', '108', '81'], ['38', '96–98', '113', '81']] },
  eu: { head: ['EU size', 'Waist (cm)', 'Hip (cm)', 'Letter'], rows: [['34', '62–65', '88–91', 'XS'], ['36', '66–69', '92–95', 'S'], ['38', '70–73', '96–99', 'M'], ['40', '74–77', '100–103', 'M/L'], ['42', '78–81', '104–107', 'L'], ['44', '82–85', '108–111', 'XL']] },
  shoes: { head: ['EU', 'UK', 'US (men)', 'Foot length (cm)'], rows: [['36', '3.5', '4.5', '22.5'], ['37', '4', '5', '23.5'], ['38', '5', '6', '24'], ['39', '6', '7', '25'], ['40', '6.5', '7.5', '25.5'], ['41', '7.5', '8.5', '26'], ['42', '8', '9', '27'], ['43', '9', '10', '27.5'], ['44', '9.5', '10.5', '28.5'], ['45', '10.5', '11.5', '29']] },
};

export default function SizeGuide({ product, onClose }) {
  const s = product.sizes;
  const key = product.category === 'Shoes' ? 'shoes' : s.includes('28') ? 'waist' : s.includes('34') ? 'eu' : 'tops';
  const t = TABLES[key];
  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onClose]);
  return (
    <div className="overlay" onClick={onClose}>
      <div className="modal small-modal" role="dialog" aria-modal="true" aria-label="Size guide" onClick={(e) => e.stopPropagation()}>
        <button className="close" onClick={onClose} aria-label="Close">×</button>
        <h2>Size guide</h2>
        <p className="muted">Measurements are of your body, not the garment. Between sizes? Size up for a relaxed fit.</p>
        <table className="size-table">
          <thead><tr>{t.head.map((h) => <th key={h}>{h}</th>)}</tr></thead>
          <tbody>{t.rows.map((r) => <tr key={r[0]} className={s.includes(r[0]) ? '' : 'dim'}>{r.map((c, i) => <td key={i}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </div>
  );
}
