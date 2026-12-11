import React from 'react';
import { Wifi, Clock, AlertCircle } from 'lucide-react';
export default function ConnectionStatus({ error, mode, cow, stale }) {
    return <>
                {/* Backend connection status */}

                {error && (

                    <div className="notice">
                        <AlertCircle size={18} />

                        Backend unavailable: {error}
                    </div>

                )}

                <div className="status">

                    <Wifi size={16} />

                    {
                        mode === 'demo' || cow?.isDemo
                            ? 'DEMO DATA'
                            : mode === 'firestore'
                                ? 'Firestore connected'
                                : 'Connecting'
                    }

                    <span>·</span>

                    <Clock size={16} />

                    {stale
                        ? 'Waiting / outdated'
                        : 'Recently received'}

                    {' · '}

                    {cow?.lastUpdated
                        ? new Date(cow.lastUpdated).toLocaleString()
                        : 'No reading'}

                </div>

    </>;
}
