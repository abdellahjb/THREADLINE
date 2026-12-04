import { useStore } from '../store.jsx';

export default function HeartButton({ id, className = '' }) {
  const { isWished, toggleWish } = useStore();
  const on = isWished(id);
  return (
    <button
      className={`heart ${on ? 'on' : ''} ${className}`}
      onClick={(e) => { e.preventDefault(); e.stopPropagation(); toggleWish(id); }}
      aria-label={on ? 'Remove from wishlist' : 'Save to wishlist'}
      aria-pressed={on}
    >
      <svg width="18" height="18" viewBox="0 0 24 24" fill={on ? 'currentColor' : 'none'} stroke="currentColor" strokeWidth="1.8"><path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10Z" /></svg>
    </button>
  );
}
