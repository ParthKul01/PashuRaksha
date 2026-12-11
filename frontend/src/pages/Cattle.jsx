import React from 'react';
import { Leaf } from 'lucide-react';
export default function Cattle({ cows, setId }) {
    return <section className="panel">
        <h2>My cattle</h2>
        {cows.map(c => <button className="cow-row" key={c.cowId} onClick={() => setId(c.cowId)}>
            <Leaf />{c.name || c.cowId}<span>{c.deviceId}</span>
        </button>)}
        {!cows.length && <p>No cattle registered. Send a sensor packet to create a record.</p>}
    </section>;
}
