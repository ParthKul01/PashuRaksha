export const val = (v, s = '') =>
    typeof v === 'number' && Number.isFinite(v)
        ? `${v.toFixed(1)}${s}`
        : '—';
