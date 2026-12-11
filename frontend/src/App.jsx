import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Home from './pages/Home.jsx';
import Workspace from './layouts/Workspace.jsx';
export default function App() {
    return <BrowserRouter><Routes>
        <Route path="/" element={<Home />} />
        <Route path="/dashboard/*" element={<Workspace />} />
        <Route path="*" element={<Home />} />
    </Routes></BrowserRouter>;
}
