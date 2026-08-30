import React from 'react';
import { MapContainer, TileLayer, Marker, Popup } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import ResizableIncident from './ResizableIncident';
import { MapEvents, MapEffect, MapStateTracker } from './MapBehaviors';
import { getIcon } from './utils/iconUtils';
import { getCursorStyle } from './utils/cursorUtils';

const AuthorityMap = ({ activeTool, incidents, busStops, helpRequests = [], onMapClick, focusLocation, onIncidentUpdate, onBusStopDelete, onHelpRequestCancel, initialMapState }) => {
    const center = initialMapState ? [initialMapState.lat, initialMapState.lng] : [6.9271, 79.8612]; // Default center (Colombo, Sri Lanka - example)
    const zoom = initialMapState ? initialMapState.zoom : 13;

    return (
        <MapContainer
            center={center}
            zoom={zoom}
            style={{ height: '100%', width: '100%' }}
            zoomControl={false}
        >
            {activeTool && (
                <style>
                    {`
                        .leaflet-container {
                            cursor: ${getCursorStyle(activeTool)} !important;
                        }
                        .leaflet-interactive {
                            cursor: ${getCursorStyle(activeTool)} !important;
                        }
                    `}
                </style>
            )}
            <TileLayer
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />

            <MapEvents activeTool={activeTool} onMapClick={onMapClick} />
            <MapEffect focusLocation={focusLocation} />
            <MapStateTracker />

            {incidents.map((incident) => (
                <ResizableIncident
                    key={incident.id}
                    incident={incident}
                    icon={getIcon(incident.type, incident.animalType)}
                    onUpdate={onIncidentUpdate}
                />
            ))}

            {helpRequests && helpRequests.map((req) => (
                <Marker
                    key={req.id}
                    position={[req.latitude, req.longitude]}
                    icon={getIcon('help')}
                >
                    <Popup>
                        <div style={{ textAlign: 'center' }}>
                            <h3 style={{ margin: '0 0 5px 0' }}>🆘 Help Request</h3>
                            <p style={{ margin: '0 0 5px 0' }}>User: {req.userId}</p>
                            <p style={{ margin: '0 0 10px 0' }}>{req.message}</p>
                            <button
                                style={{
                                    backgroundColor: '#2ecc71',
                                    color: 'white',
                                    border: 'none',
                                    padding: '5px 10px',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                                onClick={() => onHelpRequestCancel(req.id)}
                            >
                                Resolve
                            </button>
                        </div>
                    </Popup>
                </Marker>
            ))}

            {busStops && busStops.map((stop) => (
                <Marker
                    key={stop.id}
                    position={[stop.lat, stop.lng]}
                    icon={getIcon('busstop')}
                >
                    <Popup>
                        <div style={{ textAlign: 'center' }}>
                            <h3 style={{ margin: '0 0 5px 0' }}>🚏 Bus Stop</h3>
                            <button
                                style={{
                                    backgroundColor: '#ff4d4f',
                                    color: 'white',
                                    border: 'none',
                                    padding: '5px 10px',
                                    borderRadius: '4px',
                                    cursor: 'pointer'
                                }}
                                onClick={() => onBusStopDelete(stop.id)}
                            >
                                Delete Bus Stop
                            </button>
                        </div>
                    </Popup>
                </Marker>
            ))}
        </MapContainer>
    );
};

export default AuthorityMap;
