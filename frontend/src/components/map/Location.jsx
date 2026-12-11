import React from 'react';
import { MapPin } from 'lucide-react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import Follow from './Follow.jsx';
export default function Location({ location, locationError }) {
    const valid =
        location &&
        Number.isFinite(location.latitude) &&
        Number.isFinite(location.longitude);

    return (
        <section className="panel">

            <h2>
                <MapPin size={19} /> Live Location
            </h2>

            {valid ? (
                <>
                    <MapContainer
                        center={[
                            location.latitude,
                            location.longitude
                        ]}
                        zoom={16}
                        scrollWheelZoom={false}
                        style={{
                            height: 330,
                            borderRadius: 12
                        }}
                    >
                        <TileLayer
                            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
                        />

                        <Follow
                            lat={location.latitude}
                            lng={location.longitude}
                        />

                        <CircleMarker
                            center={[
                                location.latitude,
                                location.longitude
                            ]}
                            radius={10}
                            pathOptions={{
                                color: '#176344',
                                fillColor: '#22c55e',
                                fillOpacity: 0.8,
                                weight: 3
                            }}
                        >
                            <Popup>
                                <strong>PashuRaksha</strong>

                                <br />
                                Laptop Current Location

                                <br />
                                Latitude: {location.latitude.toFixed(6)}

                                <br />
                                Longitude: {location.longitude.toFixed(6)}

                                <br />
                                Accuracy: ±{Math.round(location.accuracy)} m
                            </Popup>
                        </CircleMarker>
                    </MapContainer>

                    <p
                        className="muted"
                        style={{ lineHeight: 1.8 }}
                    >
                        <strong>Latitude:</strong>{' '}
                        {location.latitude.toFixed(6)}

                        <br />

                        <strong>Longitude:</strong>{' '}
                        {location.longitude.toFixed(6)}

                        <br />

                        <strong>Accuracy:</strong>{' '}
                        ±{Math.round(location.accuracy)} meters

                        <br />

                        {/* <strong>Location source:</strong>{' '}
                        Laptop / Browser */}

                        <br />

                        <strong>Last updated:</strong>{' '}
                        {new Date(location.timestamp).toLocaleString()}
                    </p>

                    <a
                        className="btn"
                        href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
                        target="_blank"
                        rel="noopener noreferrer"
                    >
                        <MapPin size={16} /> Open in Google Maps
                    </a>
                </>
            ) : (
                <div className="empty">
                    <MapPin size={28} />

                    <p>
                        {locationError || 'Fetching current location...'}
                    </p>
                </div>
            )}

        </section>
    );
}
