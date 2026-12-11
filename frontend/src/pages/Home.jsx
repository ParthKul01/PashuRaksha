import React from 'react';
import { Link } from 'react-router-dom';
import { Leaf, Thermometer, HeartPulse, Activity, MapPin } from 'lucide-react';
export default function Home() {
    return (
        <div className="landing">

            <nav>
                <Link className="brand" to="/">
                    <Leaf /> PashuRaksha
                </Link>

                <Link className="btn" to="/dashboard">
                    Open dashboard
                </Link>
            </nav>

            <main className="hero">

                <div>
                    <span className="eyebrow">
                        SMART LIVESTOCK MONITORING
                    </span>

                    <h1>Better care for every animal.</h1>

                    <p>
                        Monitor cattle temperature, heart rate,
                        movement and location in one connected workspace.
                    </p>

                    <Link className="btn" to="/dashboard">
                        Explore dashboard →
                    </Link>

                    <p className="muted">
                        Final Year B.Tech · Division B · Group 3
                    </p>
                </div>

                <img
                    src="/logo.png"
                    alt="PashuRaksha project logo"
                />

            </main>

            <div className="features">

                {[
                    [Thermometer, 'Temperature'],
                    [HeartPulse, 'Heart rate'],
                    [Activity, 'Movement'],
                    [MapPin, 'Location tracking']
                ].map(([Icon, t]) => (

                    <section className="panel" key={t}>

                        <Icon color="#176344" />

                        <h2>{t}</h2>

                        <p>
                            {t === 'Location tracking'
                                ? 'View the current browser location on the map.'
                                : 'View the latest sensor information from the wearable belt.'}
                        </p>

                    </section>

                ))}

            </div>

            <footer>
                Sanjivani College of Engineering, Kopargaon
                · PashuRaksha
            </footer>

        </div>
    );
}
