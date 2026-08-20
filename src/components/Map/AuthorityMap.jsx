import React, { useState, useMemo } from 'react';
import { MapContainer, TileLayer, Marker, Popup, useMapEvents, Rectangle, Polygon, Circle } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';
import { saveAdminMapState } from '../../services/firebase';

// Fix for default Leaflet icon issues in React
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

// Custom Icons for different incident types
// Helper to get color based on incident type
const getIncidentColor = (type) => {
    switch (type) {
        case 'block':
        case 'road_closed':
            return '#e74c3c'; // Red
        case 'accident':
        case 'traffic':
        case 'construction':
            return '#f39c12'; // Orange
        case 'crossing':
            return '#9b59b6'; // Purple
        case 'animal':
            return '#e67e22'; // Orange/Brown
        case 'busstop':
            return '#52c41a'; // Green
        case 'danger_road':
            return '#f1c40f';
        case 'danger_area':
            return '#e74c3c';
        case 'railway_gate':
            return '#c0392b'; // Dark Red
        case 'help':
            return '#e74c3c'; // Red

        default:
            return '#3498db'; // Blue
    }
};

// Custom Icons for different incident types
const getIcon = (type, animalType = null) => {
    const color = getIncidentColor(type);
    let emoji = '⚠️';
    if (type === 'block' || type === 'road_closed') emoji = '⛔';
    else if (type === 'accident') emoji = '💥';
    else if (type === 'traffic') emoji = '🚗';
    else if (type === 'construction') emoji = '🚧';
    else if (type === 'crossing') emoji = '🚸';
    else if (type === 'busstop') emoji = '🚏';
    else if (type === 'danger_road') emoji = '🛣️';
    else if (type === 'danger_area') emoji = '⛔';
    else if (type === 'help') emoji = '🆘';
    else if (type === 'animal') {
        switch (animalType) {
            case 'elephant': emoji = '🐘'; break;
            case 'leopard': emoji = '🐆'; break;
            case 'deer': emoji = '🦌'; break;
            case 'peacock': emoji = '🦚'; break;
            case 'boar': emoji = '🐗'; break;
            default: emoji = '🐾';
        }
    }
    else if (type === 'busstop') emoji = '🚏';
    else if (type === 'railway_gate') emoji = '🚧';

    return L.divIcon({
        className: 'custom-icon',
        html: `<div style="background-color: ${color}; width: 30px; height: 30px; border-radius: 50%; border: 2px solid white; box-shadow: 0 0 4px rgba(0,0,0,0.5); display: flex; justify-content: center; align-items: center; font-size: 16px;">${emoji}</div>`,
        iconSize: [30, 30],
        iconAnchor: [15, 15]
    });
};

const getCursorStyle = (type) => {
    if (!type) return '';
    
    let emoji = '⚠️';
    if (type === 'block' || type === 'road_closed') emoji = '⛔';
    else if (type === 'accident') emoji = '💥';
    else if (type === 'traffic') emoji = '🚗';
    else if (type === 'construction') emoji = '🚧';
    else if (type === 'crossing') emoji = '🚸';
    else if (type === 'busstop') emoji = '🚏';
    else if (type === 'danger_road') emoji = '🛣️';
    else if (type === 'danger_area') emoji = '⛔';
    else if (type === 'animal') emoji = '🐾';
    else if (type === 'railway_gate') emoji = '🚧';
    
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 32 32"><text y="24" font-size="24">${emoji}</text></svg>`;
    return `url("data:image/svg+xml;utf8,${encodeURIComponent(svg)}") 16 16, crosshair`;
};

const MapEvents = ({ activeTool, onMapClick }) => {
    useMapEvents({
        click(e) {
            if (activeTool && activeTool !== 'clear') {
                console.log('Map clicked at', e.latlng);
                onMapClick(e.latlng);
            }
        },
    });
    return null;
};

const MapEffect = ({ focusLocation }) => {
    const map = useMapEvents({});

    React.useEffect(() => {
        if (focusLocation) {
            map.flyTo([focusLocation.lat, focusLocation.lng], 16, {
                animate: true,
                duration: 1.5
            });
        }
    }, [focusLocation, map]);

    return null;
};

const MapStateTracker = () => {
    const map = useMapEvents({});
    const lastSavedState = React.useRef(null);

    React.useEffect(() => {
        const interval = setInterval(() => {
            const center = map.getCenter();
            const zoom = map.getZoom();
            const currentState = { lat: center.lat, lng: center.lng, zoom };
            
            // Check if changed
            if (!lastSavedState.current || 
                lastSavedState.current.lat !== currentState.lat || 
                lastSavedState.current.lng !== currentState.lng || 
                lastSavedState.current.zoom !== currentState.zoom) {
                
                saveAdminMapState(currentState).catch(console.error);
                lastSavedState.current = currentState;
            }
        }, 10000); // Save every 10 seconds

        return () => clearInterval(interval);
    }, [map]);

    return null;
};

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

const ResizableIncident = ({ incident, icon, onUpdate }) => {
    // Default size if not set (approx 100m)
    const dLat = incident.deltaLat || 0.0009;
    const dLng = incident.deltaLng || 0.0009;
    const rotation = incident.rotation || 0;

    const center = { lat: parseFloat(incident.lat), lng: parseFloat(incident.lng) };

    // Helper: Rotate point around center
    const rotatePoint = (point, origin, angle) => {
        const rad = (angle * Math.PI) / 180;
        const rx = Math.cos(rad) * (point.lng - origin.lng) - Math.sin(rad) * (point.lat - origin.lat) + origin.lng;
        const ry = Math.sin(rad) * (point.lng - origin.lng) + Math.cos(rad) * (point.lat - origin.lat) + origin.lat;
        return { lat: ry, lng: rx };
    };

    // Calculate unrotated corners relative to center
    const nw = { lat: center.lat + dLat, lng: center.lng - dLng };
    const ne = { lat: center.lat + dLat, lng: center.lng + dLng };
    const se = { lat: center.lat - dLat, lng: center.lng + dLng };
    const sw = { lat: center.lat - dLat, lng: center.lng - dLng };

    // Apply rotation
    const corners = [
        rotatePoint(nw, center, rotation),
        rotatePoint(ne, center, rotation),
        rotatePoint(se, center, rotation),
        rotatePoint(sw, center, rotation)
    ];

    const polygonCoords = corners.map(c => [c.lat, c.lng]);

    // Rotation Handle Position (Above Top Center)
    const topCenter = { lat: center.lat + dLat + 0.0005, lng: center.lng }; // Offset slightly up
    const rotHandlePos = rotatePoint(topCenter, center, rotation);


    const color = getIncidentColor(incident.type);

    // Center Drag Handler
    const centerHandlers = useMemo(
        () => ({
            dragend(e) {
                const marker = e.target;
                if (marker) {
                    const { lat, lng } = marker.getLatLng();
                    onUpdate(incident.id, { ...incident, lat, lng });
                }
            },
        }),
        [incident, onUpdate]
    );

    // Resize Handler
    const onResize = (e) => {
        const marker = e.target;
        if (marker) {
            const { lat, lng } = marker.getLatLng();
            // Calculate distance from center (simplified resizing, treats drag as modifying bounds)
            // Note: Rotation complicates "perfect" corner dragging interaction math.
            // Simplified: Distance from center defines box size.

            const distLat = Math.abs(lat - center.lat);
            const distLng = Math.abs(lng - center.lng);

            // We use the MAX distance to ensure it doesn't collapse easily during rotation confusion
            // Or better, un-rotate the mouse cursor position to find "local" dLat/dLng
            // For now, let's stick to simple absolute distance resizing
            // (Improvements: Inverse rotation to axis-aligned space for precise sizing)

            onUpdate(incident.id, {
                ...incident,
                deltaLat: distLat,
                deltaLng: distLng
            });
        }
    };

    // Rotation Handler
    const onRotate = useMemo(
        () => ({
            drag(e) {
                // Live rotation feedback could go here if state was local
            },
            dragend(e) {
                const marker = e.target;
                if (marker) {
                    const { lat, lng } = marker.getLatLng();
                    // Calculate angle from center to mouse
                    const dy = lat - center.lat;
                    const dx = lng - center.lng;
                    // Initial handle was at North (positive Lat), so 0 deg is UP.
                    // Math.atan2(y, x) -> 0 is Right (East).
                    // We want 0 to be North.

                    // Convert Leaflet LatLng to cartesian approximation? 
                    // lat increase = y increase. lng increase = x increase.
                    let angleRad = Math.atan2(dx, dy); // Note: dx, dy swapped for North-Zero reference?
                    // Usually atan2(y, x). 
                    // If we want North (Y+) to be 0:
                    // x=0, y=1 -> atan2(1, 0) = PI/2. We want 0.
                    // Let's use standard bearing formula.

                    let angleDeg = (angleRad * 180) / Math.PI;

                    onUpdate(incident.id, { ...incident, rotation: angleDeg });
                }
            }
        }),
        [center, incident, onUpdate]
    );


    // Helper to create resize handle
    const Handle = ({ position, cursor, handler, color, iconType }) => (
        <Marker
            position={[position.lat, position.lng]}
            draggable={true}
            eventHandlers={handler}
            icon={L.divIcon({
                className: 'custom-handle',
                html: `<div style="width: 12px; height: 12px; background: ${color || 'white'}; border: 2px solid ${getIncidentColor(incident.type)}; cursor: ${cursor}; border-radius: 50%;"></div>`,
                iconSize: [12, 12],
                iconAnchor: [6, 6]
            })}
        />
    );

    return (
        <React.Fragment>
            {/* The Zone Area */}
            <Polygon
                positions={polygonCoords}
                pathOptions={{ color: color, fillColor: color, fillOpacity: 0.3, weight: 1, dashArray: '5, 5' }}
            />

            {/* CROSSING SPECIFIC: Inner Walker Zone (Detection Radius) */}
            {incident.type === 'crossing' && (
                <Circle
                    center={[center.lat, center.lng]}
                    radius={30} // 30m fixed radius as per mobile logic
                    pathOptions={{ color: '#2ecc71', fillColor: '#2ecc71', fillOpacity: 0.5, weight: 1 }}
                />
            )}

            {/* RAILWAY GATE SPECIFIC: Inner Train Zone */}
            {incident.type === 'railway_gate' && (
                <Circle
                    center={[center.lat, center.lng]}
                    radius={50} // 50m radius
                    pathOptions={{ color: '#c0392b', fillColor: '#c0392b', fillOpacity: 0.3, weight: 1, dashArray: '4, 4' }}
                />
            )}
            {/* Note: React-Leaflet uses <Circle /> component, but I need to check imports. */}
            {/* Let's use standard Polygon first to be safe, or import Circle. */}

            {/* Rotation Handle (Green Line + Knob) */}
            <Polygon
                positions={[[center.lat, center.lng], [rotHandlePos.lat, rotHandlePos.lng]]}
                pathOptions={{ color: 'green', weight: 1, dashArray: '2, 4' }}
            />
            <Marker
                position={[rotHandlePos.lat, rotHandlePos.lng]}
                draggable={true}
                eventHandlers={onRotate}
                icon={L.divIcon({
                    className: 'rotate-handle',
                    html: `<div style="width: 14px; height: 14px; background: #2ecc71; border: 2px solid white; cursor: grab; border-radius: 50%; box-shadow: 0 0 2px black;">↻</div>`,
                    iconSize: [14, 14],
                    iconAnchor: [7, 7]
                })}
            />


            {/* Resize Handles (Corners) */}
            {corners.map((corner, i) => (
                <Handle
                    key={i}
                    position={corner}
                    cursor="move"
                    handler={{ dragend: onResize }}
                />
            ))}

            {/* Center Icon (Draggable to move entire zone) */}
            <Marker
                draggable={true}
                eventHandlers={centerHandlers}
                position={center}
                icon={icon}
                zIndexOffset={100} // Keep icon on top
            >
                <Popup>
                    <div style={{ minWidth: '150px' }}>
                        <h4 style={{ margin: '0 0 5px 0', color: '#e74c3c' }}>{incident.type?.toUpperCase()}</h4>
                        {incident.type === 'crossing' && incident.isRequesting && (
                             <div style={{ marginBottom: '10px' }}>
                                 <div style={{ color: 'red', fontWeight: 'bold' }}>Active Request!</div>
                                 <button
                                     style={{ backgroundColor: '#e74c3c', color: 'white', border: 'none', padding: '4px 8px', borderRadius: '4px', cursor: 'pointer', marginTop: '5px' }}
                                     onClick={(e) => {
                                         e.stopPropagation();
                                         onUpdate(incident.id, { ...incident, isRequesting: false, requestingUserId: null });
                                     }}
                                 >
                                     Cancel Request
                                 </button>
                             </div>
                        )}
                        {incident.type === 'railway_gate' && (
                             <div style={{ marginBottom: '10px', fontSize: '14px' }}>
                                 <p style={{ margin: '0 0 5px 0' }}>
                                     <strong>Gate Status:</strong> 
                                     <span style={{ color: incident.gateStatus === 'closed' ? '#e74c3c' : '#2ecc71', marginLeft: '5px' }}>
                                         {incident.gateStatus ? incident.gateStatus.toUpperCase() : 'UNKNOWN'}
                                     </span>
                                 </p>
                                 {incident.arrivalTime && (
                                     <p style={{ margin: '0' }}><strong>Train Expected:</strong> {incident.arrivalTime}</p>
                                 )}
                             </div>
                        )}
                        <p style={{ margin: '0 0 5px 0', fontSize: '12px', color: '#666' }}>Green Handle: Rotate<br />White Corners: Resize</p>
                        <p style={{ margin: '0 0 5px 0' }}><strong>Rotation:</strong> {Math.round(rotation)}°</p>
                    </div>
                </Popup>
            </Marker>
        </React.Fragment>
    );
};


export default AuthorityMap;
