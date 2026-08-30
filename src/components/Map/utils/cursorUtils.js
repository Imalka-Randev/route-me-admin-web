export const getCursorStyle = (type) => {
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
