import React from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Leaf, LayoutDashboard, HeartPulse, MapPin, ChartNoAxesCombined } from 'lucide-react';
export default function Sidebar({ menu, setMenu }) {
    const links = [
        ['/dashboard', 'Overview', LayoutDashboard],

        ['/dashboard/cattle', 'My cattle', Leaf],

        ['/dashboard/health', 'Health monitoring', HeartPulse],

        ['/dashboard/tracking', 'Live tracking', MapPin],

        ['/dashboard/analytics', 'Analytics', ChartNoAxesCombined]
    ];

    return (
        <aside className={menu ? 'open' : ''}>

                <Link className="brand" to="/">
                    <Leaf /> PashuRaksha
                </Link>

                <p className="nav-label">
                    FARM WORKSPACE
                </p>

                {links.map(([url, t, Icon]) => (

                    <NavLink
                        end={url === '/dashboard'}
                        key={url}
                        to={url}
                        onClick={() => setMenu(false)}
                    >
                        <Icon size={19} />
                        {t}
                    </NavLink>

                ))}

                <div className="aside-bottom">
                    Academic prototype

                    <br />

                    Division B · Group 3
                </div>

            </aside>
    );
}
