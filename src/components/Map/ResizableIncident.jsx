import React, { useMemo } from 'react';
import { Marker, Popup, Polygon, Circle } from 'react-leaflet';
import L from 'leaflet';
import { getIncidentColor } from './utils/iconUtils';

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
            const distLat = Math.abs(lat - center.lat);
            const distLng = Math.abs(lng - center.lng);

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
            },
            dragend(e) {
                const marker = e.target;
                if (marker) {
                    const { lat, lng } = marker.getLatLng();
                    const dy = lat - center.lat;
                    const dx = lng - center.lng;

                    let angleRad = Math.atan2(dx, dy); 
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

export default ResizableIncident;
