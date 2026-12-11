import { useEffect, useState } from 'react';
import { get } from '../services/api.js';

export default function usePrediction(cowId) {
    const [data, setData] = useState(null);
    const [error, setError] = useState('');

    useEffect(() => {
        let alive = true;
        setData(null);
        setError('');
        async function refresh() {
            try {
                const result = await get('/api/cows/' + encodeURIComponent(cowId) + '/prediction', 'Prediction API unavailable');
                if (alive) {
                    setData(result);
                    setError('');
                }
            } catch (e) {
                if (alive) setError(e.message);
            }
        }
        refresh();
        const timer = setInterval(refresh, 5000);
        return () => {
            alive = false;
            clearInterval(timer);
        };
    }, [cowId]);

    return { data, error };
}
