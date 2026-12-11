import { useState, useEffect } from 'react';
import { get } from '../services/api.js';
export default function useCattle() {
    const [cows, setCows] = useState([]);
    const [id, setId] = useState('COW001');
    const [rows, setRows] = useState([]);
    const [error, setError] = useState('');
    const [mode, setMode] = useState('');
    const [now, setNow] = useState(Date.now());

    // ===================================================
    // FETCH LATEST CATTLE DATA
    // ===================================================

    useEffect(() => {

        let active = true;

        async function refresh() {
            try {

                const [c, h] = await Promise.all([
                    get('/api/cows'),
                    get('/api/health')
                ]);

                if (active) {
                    setCows(c);
                    setMode(h.mode);
                    setError('');
                    setNow(Date.now());
                }

            } catch (e) {

                if (active) {
                    setError(e.message);
                    setNow(Date.now());
                }

            }
        }

        refresh();

        const t = setInterval(refresh, 5000);

        return () => {
            active = false;
            clearInterval(t);
        };

    }, []);

    // ===================================================
    // SELECT AVAILABLE CATTLE
    // ===================================================

    useEffect(() => {

        if (
            cows.length &&
            !cows.some(c => c.cowId === id)
        ) {
            setId(cows[0].cowId);
        }

    }, [cows, id]);

    // ===================================================
    // FETCH HISTORICAL READINGS
    // ===================================================

    useEffect(() => {

        let active = true;

        setRows([]);

        async function refresh() {
            try {

                const r = await get(
                    `/api/cows/${encodeURIComponent(id)}/readings`
                );

                if (active) {
                    setRows(r);
                }

            } catch {

                if (active) {
                    setRows([]);
                }

            }
        }

        refresh();

        const t = setInterval(refresh, 10000);

        return () => {
            active = false;
            clearInterval(t);
        };

    }, [id]);

    // ===================================================
    // SELECTED COW
    // ===================================================

    const cow = cows.find(c => c.cowId === id);

    const stale =
        !cow?.lastUpdated ||
        now - new Date(cow.lastUpdated).getTime() > 120000;

    return { cows, id, setId, rows, error, mode, cow, stale };
}
