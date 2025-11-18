
import React, { createContext, useState, useContext, ReactNode, useCallback, useEffect } from 'react';
import { LocationContextType } from '../types';

const LocationContext = createContext<LocationContextType | undefined>(undefined);

export const LocationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [latitude, setLatitude] = useState<number | null>(null);
    const [longitude, setLongitude] = useState<number | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [isLocationSelectionOpen, setLocationSelectionOpen] = useState(false);
    const [city, setCityState] = useState<string>('Hyderabad'); // Default city
    const [isDetecting, setIsDetecting] = useState(false);

    const requestLocation = useCallback(async () => {
        if (!navigator.geolocation) {
            setError('Geolocation is not supported by your browser.');
            return;
        }

        setIsDetecting(true);
        setError(null);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                setLatitude(latitude);
                setLongitude(longitude);

                try {
                    // Use OpenStreetMap's Nominatim for reverse geocoding, requesting English names
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=en`);
                    if (!response.ok) {
                        throw new Error('Failed to fetch city from coordinates.');
                    }
                    const data = await response.json();
                    
                    // Nominatim provides city in various properties, check in order of preference
                    const city = data.address.city || data.address.town || data.address.village || data.address.county;

                    if (city) {
                        setCityState(city);
                        setLocationSelectionOpen(false); // Close modal on success
                    } else {
                        console.log('Geocoding result did not contain a city:', data);
                        setError('Could not determine your city from your location. Please select it manually.');
                    }
                } catch (geoError) {
                     console.error('Reverse geocoding failed:', geoError);
                     setError('Could not determine your city. Please select it manually.');
                } finally {
                    setIsDetecting(false);
                }
            },
            () => {
                setError('Unable to retrieve your location. Please grant permission in your browser settings.');
                setIsDetecting(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 20000,
                maximumAge: 0,
            }
        );
    }, []);

    // Automatically request location when the app loads
    useEffect(() => {
        requestLocation();
    }, [requestLocation]);
    
    const setCity = (newCity: string) => {
        setCityState(newCity);
        setLocationSelectionOpen(false);
    };
    
    const openLocationSelection = () => setLocationSelectionOpen(true);
    const closeLocationSelection = () => setLocationSelectionOpen(false);

    const value: LocationContextType = {
        latitude,
        longitude,
        error,
        isLocationSelectionOpen,
        city,
        setCity,
        isDetecting,
        requestLocation,
        openLocationSelection,
        closeLocationSelection,
    };

    return <LocationContext.Provider value={value}>{children}</LocationContext.Provider>;
};

export const useLocation = (): LocationContextType => {
    const context = useContext(LocationContext);
    if (context === undefined) {
        throw new Error('useLocation must be used within a LocationProvider');
    }
    return context;
};
