import { useState, useEffect } from 'react';
import { message } from 'antd';

export const useLocationSearch = (onSearch) => {
    const [query, setQuery] = useState('');
    const [debouncedQuery, setDebouncedQuery] = useState('');
    const [options, setOptions] = useState([]);
    const [isLoading, setIsLoading] = useState(false);

    // 1. Fast, non-blocking state update for UI
    const handleSearch = (value) => {
        setQuery(value);
    };

    // 2. Debounce effect: Wait for user to stop typing before setting debounced query
    useEffect(() => {
        const handler = setTimeout(() => {
            setDebouncedQuery(query);
        }, 300); // 300ms is industry standard for fast yet safe typing debounce

        return () => {
            clearTimeout(handler);
        };
    }, [query]);

    // 3. API Fetch effect: Only runs when the debounced query changes
    useEffect(() => {
        const fetchSuggestions = async () => {
            if (!debouncedQuery.trim()) {
                setOptions([]);
                return;
            }

            // Check if it's a coordinate search; if so, no autocomplete needed
            const coordinatePattern = /^[+-]?\d+(\.\d+)?[\s,]+[+-]?\d+(\.\d+)?$/;
            if (coordinatePattern.test(debouncedQuery.trim())) {
                setOptions([]);
                return;
            }

            setIsLoading(true);
            try {
                // Nominatim search API with limit 5 for suggestions (filtered to Sri Lanka)
                const response = await fetch(`https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(debouncedQuery)}&countrycodes=lk&limit=5`);
                const data = await response.json();
                
                if (data && data.length > 0) {
                    const formattedOptions = data.map(item => ({
                        value: `${item.lat},${item.lon}`, 
                        label: item.display_name,
                        lat: parseFloat(item.lat),
                        lng: parseFloat(item.lon)
                    }));
                    setOptions(formattedOptions);
                } else {
                    setOptions([]);
                }
            } catch (error) {
                console.error('Error fetching suggestions:', error);
                setOptions([]);
            } finally {
                setIsLoading(false);
            }
        };

        fetchSuggestions();
    }, [debouncedQuery]);

    // Triggered when user clicks a suggestion from the dropdown
    const handleSelect = (value, option) => {
        setQuery(option.label); // Show the readable address in input
        onSearch({ lat: option.lat, lng: option.lng });
    };

    // Triggered when user forces enter key or clicks the search button
    const handleManualSubmit = () => {
        if (!query.trim()) return;

        // Check if it's a coordinate first
        const coordinatePattern = /^[+-]?\d+(\.\d+)?[\s,]+[+-]?\d+(\.\d+)?$/;
        if (coordinatePattern.test(query.trim())) {
            const parts = query.split(/[,\s]+/).filter(Boolean);
            if (parts.length >= 2) {
                const lat = parseFloat(parts[0]);
                const lng = parseFloat(parts[1]);
                if (!isNaN(lat) && !isNaN(lng) && lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180) {
                    onSearch({ lat, lng });
                    return;
                }
            }
        }
        
        // If there's an option available, select the first one
        if (options.length > 0) {
            const firstOption = options[0];
            handleSelect(firstOption.value, firstOption);
        } else {
            message.warning("No location found or please select a location from the dropdown suggestions.");
        }
    };

    return {
        query,
        options,
        isLoading,
        handleSearch,
        handleSelect,
        handleManualSubmit
    };
};
