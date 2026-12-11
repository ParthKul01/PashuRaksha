import React from 'react';
import { Menu } from 'lucide-react';
export default function DashboardHeader({ menu, setMenu, id, setId, cows }) {
    return (
        <header>

                    <div>

                        <button
                            className="mobile"
                            onClick={() => setMenu(!menu)}
                            aria-label="Toggle menu"
                        >
                            <Menu />
                        </button>

                        <h1>Farm monitoring</h1>

                        <p className="muted">
                            PashuRaksha · Sensor workspace
                        </p>

                    </div>

                    <select
                        aria-label="Select cow"
                        value={id}
                        onChange={e => setId(e.target.value)}
                    >

                        {cows.length ? (

                            cows.map(c => (

                                <option
                                    key={c.cowId}
                                    value={c.cowId}
                                >
                                    {c.name || c.cowId}
                                </option>

                            ))

                        ) : (

                            <option value={id}>
                                No cattle yet
                            </option>

                        )}

                    </select>

                </header>
    );
}
