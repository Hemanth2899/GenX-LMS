import { useCallback, useEffect, useState } from 'react';
import { DEPT_META } from '../constants';

// Runs an async function on mount (and when deps change) and tracks loading / error state.
export function useAsync(fn, deps = []) {
  const [state, setState] = useState({ data: null, loading: true, error: '' });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const run = useCallback(() => {
    setState((s) => ({ ...s, loading: true, error: '' }));
    return fn()
      .then((data) => setState({ data, loading: false, error: '' }))
      .catch((e) => setState({ data: null, loading: false, error: e.message }));
  }, deps);
  useEffect(() => { run(); }, [run]);
  return { ...state, reload: run };
}

export function Status({ loading, error, children }) {
  if (loading) return <p className="muted">Loading…</p>;
  if (error) return <p className="alert">{error}</p>;
  return children;
}

export const Empty = ({ children }) => <div className="card empty">{children}</div>;
export const Badge = ({ tone = 'gray', children }) => <span className={`badge ${tone}`}>{children}</span>;

// Coloured course banner with a department icon (no external images needed).
export const Banner = ({ dept }) => (
  <div className="banner" style={{ background: DEPT_META[dept]?.gradient }}><span>{DEPT_META[dept]?.icon || '📘'}</span></div>
);

// Simple horizontal bar chart (no chart library needed). items: [{ label, value }] with value 0-100.
export function BarChart({ items, unit = '%' }) {
  if (!items.length) return <Empty>No data yet.</Empty>;
  return (
    <div className="card chart">
      {items.map((it) => (
        <div className="bar-row" key={it.label}>
          <span className="bar-label" title={it.label}>{it.label}</span>
          <div className="bar-track"><div className={`bar-fill ${it.value >= 70 ? 'good' : it.value >= 50 ? 'mid' : 'low'}`} style={{ width: `${Math.min(100, it.value)}%` }} /></div>
          <b>{it.value}{unit}</b>
        </div>
      ))}
    </div>
  );
}
