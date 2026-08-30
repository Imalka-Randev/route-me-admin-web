import React from 'react';
import { useMapEvents } from 'react-leaflet';
import { saveAdminMapState } from '../../services/firebase';

export const MapEvents = ({ activeTool, onMapClick }) => {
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

export const MapEffect = ({ focusLocation }) => {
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

export const MapStateTracker = () => {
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
