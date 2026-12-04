import { useStore } from '../store.jsx';

export default function Toast() {
  const { toast } = useStore();
  return <div className={`toast ${toast ? 'show' : ''}`} role="status">{toast}</div>;
}
