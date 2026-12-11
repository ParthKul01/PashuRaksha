export const validId = s => typeof s === 'string' && /^[A-Za-z0-9_-]{1,40}$/.test(s);
const iso = v => v?.toDate ? v.toDate().toISOString() : v || null;
export const normalize = (d, id) => ({ ...d, cowId: id, lastUpdated: iso(d.lastUpdated), gpsUpdated: iso(d.gpsUpdated) });
