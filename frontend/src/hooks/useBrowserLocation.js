import { useState, useEffect } from 'react';
export default function useBrowserLocation() {
    const [location, setLocation] = useState(null);
    const [locationError, setLocationError] = useState('');
    const [locationStatus, setLocationStatus] =
        useState('Fetching location');

    useEffect(() => {
        let active = true;

        if (!window.isSecureContext) {
            setLocationError(
                'Location requires localhost or an HTTPS website.'
            );
            setLocationStatus('Unavailable');
            return;
        }

        if (!navigator.geolocation) {
            setLocationError(
                'Geolocation is not supported by this browser.'
            );
            setLocationStatus('Unavailable');
            return;
        }

        const watchId = navigator.geolocation.watchPosition(
            (position) => {
                if (!active) return;

                setLocation({
                    latitude: position.coords.latitude,
                    longitude: position.coords.longitude,
                    accuracy: position.coords.accuracy,
                    timestamp: position.timestamp
                });

                setLocationError('');
                setLocationStatus('Location available');
            },

            (error) => {
                if (!active) return;

                setLocation(null);

                switch (error.code) {
                    case 1:
                        setLocationError(
                            'Location permission denied. Allow location access in your browser.'
                        );
                        setLocationStatus('Permission denied');
                        break;

                    case 2:
                        setLocationError(
                            'Location unavailable. Enable laptop location services.'
                        );
                        setLocationStatus('Unavailable');
                        break;

                    case 3:
                        setLocationError(
                            'Location request timed out. Check your location settings.'
                        );
                        setLocationStatus('Timed out');
                        break;

                    default:
                        setLocationError(error.message);
                        setLocationStatus('Unavailable');
                }
            },

            {
                enableHighAccuracy: true,
                timeout: 20000,
                maximumAge: 5000
            }
        );

        return () => {
            active = false;
            navigator.geolocation.clearWatch(watchId);
        };
    }, []);

    return {
        location,
        locationError,
        locationStatus
    };
}
