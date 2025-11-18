
import React, { useEffect } from 'react';
import { MapContainer, TileLayer, Marker, useMap } from 'react-leaflet';
import L from 'leaflet';
import { useTheme } from '../../context/ThemeContext';

interface MapProps {
    center: { lat: number; lng: number };
    zoom: number;
}

// Custom component to update map view when props change
const ChangeView: React.FC<{ center: [number, number]; zoom: number }> = ({ center, zoom }) => {
    const map = useMap();
    useEffect(() => {
        map.setView(center, zoom);
    }, [center, zoom, map]);
    return null;
};

// A custom red marker icon to match the app's branding
const customIcon = new L.Icon({
    iconUrl: `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%23f84464" width="40px" height="40px"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z" stroke="white" stroke-width="0.5" /><path d="M0 0h24v24H0z" fill="none"/></svg>'
    )}`,
    iconSize: [40, 40],
    iconAnchor: [20, 40], // Point of the icon which will correspond to marker's location
    popupAnchor: [0, -40], // Point from which the popup should open relative to the iconAnchor
});

const Map: React.FC<MapProps> = ({ center, zoom }) => {
    const { theme } = useTheme();
    const position: [number, number] = [center.lat, center.lng];

    const lightTileUrl = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
    const darkTileUrl = "https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png";
    
    const lightAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';
    const darkAttribution = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>';

    return (
        <MapContainer center={position} zoom={zoom} scrollWheelZoom={false} className="h-[400px] w-full rounded-lg border-4 border-gray-200 dark:border-brand-gray shadow-lg z-0">
            <ChangeView center={position} zoom={zoom} />
            <TileLayer
                key={theme} // Add key to force re-render on theme change
                attribution={theme === 'dark' ? darkAttribution : lightAttribution}
                url={theme === 'dark' ? darkTileUrl : lightTileUrl}
            />
            <Marker position={position} icon={customIcon} />
        </MapContainer>
    );
};

export default Map;
