import L from 'leaflet';
import icon from 'leaflet/dist/images/marker-icon.png';
import iconShadow from 'leaflet/dist/images/marker-shadow.png';

let DefaultIcon = L.icon({
    iconUrl: icon,
    shadowUrl: iconShadow,
    iconAnchor: [12, 41]
});

L.Marker.prototype.options.icon = DefaultIcon;

export const getIncidentColor = (type) => {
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

export const getIcon = (type, animalType = null) => {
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
