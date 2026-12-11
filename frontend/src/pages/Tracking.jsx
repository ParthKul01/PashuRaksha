import React from 'react';
import Location from '../components/map/Location.jsx';
export default function Tracking({ location, locationError }) {
    return <Location location={location} locationError={locationError} />;
}
