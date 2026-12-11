import { useEffect } from 'react';
import { useMap } from 'react-leaflet';
export default function Follow({ lat, lng }) {
    const map = useMap();

    useEffect(() => {
        map.setView([lat, lng], map.getZoom());
    }, [lat, lng, map]);

    return null;
}
