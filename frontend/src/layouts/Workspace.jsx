import React, { useState } from 'react';
import { Routes, Route } from 'react-router-dom';
import useCattle from '../hooks/useCattle.js';
import useBrowserLocation from '../hooks/useBrowserLocation.js';
import Sidebar from '../components/layout/Sidebar.jsx';
import DashboardHeader from '../components/layout/DashboardHeader.jsx';
import ConnectionStatus from '../components/layout/ConnectionStatus.jsx';
import Overview from '../pages/Overview.jsx';
import Cattle from '../pages/Cattle.jsx';
import Health from '../pages/Health.jsx';
import Tracking from '../pages/Tracking.jsx';
import Analytics from '../pages/Analytics.jsx';
export default function Workspace() {
    const [menu, setMenu] = useState(false);
    const cattle = useCattle();
    const browserLocation = useBrowserLocation();
    return <div className="workspace">
        <Sidebar menu={menu} setMenu={setMenu} />
        <main className="content">
            <DashboardHeader {...cattle} menu={menu} setMenu={setMenu} />
            <ConnectionStatus {...cattle} />
            <Routes>
                <Route index element={<Overview {...cattle} {...browserLocation} />} />
                <Route path="cattle" element={<Cattle {...cattle} />} />
                <Route path="health" element={<Health {...cattle} />} />
                <Route path="tracking" element={<Tracking {...browserLocation} />} />
                <Route path="analytics" element={<Analytics {...cattle} />} />
                <Route path="*" element={<p>Page not found.</p>} />
            </Routes>
            <footer>Prototype monitoring only · Authentication and clinical validation pending</footer>
        </main>
    </div>;
}
