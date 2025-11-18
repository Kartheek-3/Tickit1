import React, { useMemo, useState } from 'react';
import Modal from './Modal';
import Button from './Button';
import { useLocation } from '../../context/LocationContext';
import { useData } from '../../context/DataContext';
import Spinner from './Spinner';

interface LocationModalProps {
    isOpen: boolean;
    onClose: () => void;
}

// --- SVG Icons for UI Elements ---

const UseLocationIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={1.5}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657l-4.243 4.243a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
    </svg>
);

// --- SVG Icons for Popular Cities ---
const iconProps = {
    className: "w-12 h-12 text-purple-600 dark:text-purple-400",
    strokeWidth: "1.5",
    fill: "none",
    stroke: "currentColor",
    viewBox: "0 0 64 64"
};

const AhmedabadIcon: React.FC = () => (
    <svg {...iconProps} strokeWidth="1.5" viewBox="0 0 64 64">
        <path d="M12 60h40" />
        <path d="M16 60V28a16 16 0 0 1 32 0v32" />
        {/* Tree of life */}
        <path d="M32 48V32" />
        <path d="M32 32c-8 0-8-8-8-8s0-8 8-8 8 0 8 8-8 8-8 8z" />
        <path d="M24 32c-4 0-4-4-4-4" />
        <path d="M40 32c4 0 4-4 4-4" />
        <path d="M32 48c-8 0-8 8-8 8" />
        <path d="M32 48c8 0 8 8 8 8" />
    </svg>
);
const BengaluruIcon: React.FC = () => <svg {...iconProps}><path d="M2 58 h60 M6 58 v-16 h52 v16 M14 58v-16 M22 58v-16 M30 58v-16 M34 58v-16 M42 58v-16 M50 58v-16 M14 42 v-8 h36 v8 M20 42v-8 M28 42v-8 M36 42v-8 M44 42v-8 M24 34 v-10 h16 v10 M26 24 C 26 16 38 16 38 24 M32 16 v-4 m-2 0 h4" /></svg>;
const ChandigarhIcon: React.FC = () => <svg {...iconProps}><path d="M32 52V20m-12 8l12-8 12 8" /><path d="M20 28c0-12 24-12 24 0" /><path d="M22 40c0-12 20-12 20 0" /></svg>;
const ChennaiIcon: React.FC = () => (
    <svg {...iconProps} strokeWidth="2" viewBox="0 0 64 64">
        <path d="M14 60h36v-8H14z" />
        <path d="M18 52l-2-16h32l-2 16z" />
        <path d="M22 36l-1-8h22l-1 8z" />
        <path d="M26 28l-1-8h14l-1 8z" />
        <path d="M28 20h8v-4h-8z" />
    </svg>
);
const DelhiNCRIcon: React.FC = () => (
    <svg {...iconProps} strokeWidth="2" viewBox="0 0 64 64">
        <path d="M12 60h40" />
        <path d="M16 60V28h8V20h16v8h8V60" />
        <path d="M24 20h16" />
        <path d="M12 16h40" />
        <path d="M16 12h32" />
        <path d="M20 8h24" />
        <path d="M30 4h4" />
    </svg>
);
const GoaIcon: React.FC = () => <svg {...iconProps}><path d="M16 52c-8 0-8-8-8-8s0-8 8-8m32 16c8 0 8-8 8-8s0-8-8-8" /><path d="M24 52V20l-8-8m24 32V20l8-8" /><path d="M12 12l12 12m-4-12l12 12M32 8l12 12" /></svg>;
const HyderabadIcon: React.FC = () => <svg {...iconProps}><path d="M10 52h44M14 52V24h8v-8h4v8h8v-8h4v8h8V52" /><path d="M14 24a20 20 0 1136 0" /></svg>;
const KochiIcon: React.FC = () => <svg {...iconProps} strokeWidth="2" viewBox="0 0 64 64" strokeLinecap="round" strokeLinejoin="round"><path d="M4 54 h56 M8 58 h48" /><path d="M14 50 h36 v-4 a18 6 0 10-36 0 v4z" /><path d="M20 46 v-8 a12 8 0 0124 0 v8" /><path d="M12 36 c0-6 6-10 6-10 s6 4 6 10 M18 46 v-10" /><path d="M52 36 c0-6-6-10-6-10 s-6 4-6 10 M46 46 v-10" /></svg>;
const KolkataIcon: React.FC = () => <svg {...iconProps}><path d="M8 52h48M12 52V36c0-16 40-16 40 0v16" /><path d="M12 36L32 12l20 24" /><path d="M4 36h56" /></svg>;
const MumbaiIcon: React.FC = () => (
    <svg {...iconProps} strokeWidth="2" viewBox="0 0 64 64">
        <path d="M10 60h44" />
        <path d="M14 60V36h36V60" />
        <path d="M22 60V40c0-8 5.37-14 10-14s10 6 10 14v20" />
        <path d="M14 36h36" />
        <path d="M26 22h12v4H26z" />
        <path d="M22 18h20v4H22z" />
        <path d="M18 14h28v4H18z" />
    </svg>
);
const PuneIcon: React.FC = () => (
    <svg {...iconProps} strokeWidth="2" viewBox="0 0 64 64">
        <path d="M8 60h48" />
        <path d="M12 60V32h40v28" />
        <path d="M24 60V40c0-8 4-8 8-8s8 0 8 8v20" />
        <path d="M12 32h40" />
        <path d="M20 32v-8h24v8" />
        <path d="M16 24h32" />
        <path d="M28 24v-4m8 4v-4m-4 4v-4" />
    </svg>
);


const LocationSelectionModal: React.FC<LocationModalProps> = ({ isOpen, onClose }) => {
    const { setCity, requestLocation, error, isDetecting } = useLocation();
    const { theatres, events, restaurants } = useData();
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedLetter, setSelectedLetter] = useState('A');

    const availableCities = useMemo(() => {
        const cities = new Set<string>();
        theatres.forEach(t => cities.add(t.city));
        events.forEach(e => cities.add(e.city));
        restaurants.forEach(r => cities.add(r.city));
        return Array.from(cities).sort();
    }, [theatres, events, restaurants]);

    const popularCities = useMemo(() => [
        { name: 'Ahmedabad', icon: <AhmedabadIcon /> },
        { name: 'Bengaluru', icon: <BengaluruIcon /> },
        { name: 'Chandigarh', icon: <ChandigarhIcon /> },
        { name: 'Chennai', icon: <ChennaiIcon /> },
        { name: 'Delhi NCR', icon: <DelhiNCRIcon /> },
        { name: 'Goa', icon: <GoaIcon /> },
        { name: 'Hyderabad', icon: <HyderabadIcon /> },
        { name: 'Kochi', icon: <KochiIcon /> },
        { name: 'Kolkata', icon: <KolkataIcon /> },
        { name: 'Mumbai', icon: <MumbaiIcon /> },
        { name: 'Pune', icon: <PuneIcon /> },
    ].filter(city => availableCities.includes(city.name)), [availableCities]);
    
    const popularCityNames = useMemo(() => new Set(popularCities.map(c => c.name)), [popularCities]);

    const allOtherCities = useMemo(() => availableCities.filter(city => !popularCityNames.has(city)), [availableCities, popularCityNames]);

    const filteredCities = useMemo(() => {
        if (searchTerm) {
            return availableCities.filter(city => city.toLowerCase().includes(searchTerm.toLowerCase()));
        }
        return allOtherCities.filter(city => city.toUpperCase().startsWith(selectedLetter));
    }, [searchTerm, availableCities, allOtherCities, selectedLetter]);

    const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split('');

    const handleCitySelect = (city: string) => {
        setCity(city);
        onClose();
    };

    return (
        <Modal isOpen={isOpen} onClose={onClose} title="Select Location" size="2xl">
            <div className="space-y-6">
                <input
                    type="text"
                    placeholder="Search city, area or locality"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full bg-white dark:bg-brand-dark p-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red"
                />

                <button
                    onClick={requestLocation}
                    disabled={isDetecting}
                    className="w-full flex items-center p-3 rounded-lg text-lg font-medium transition text-purple-600 dark:text-purple-400 hover:bg-purple-50 dark:hover:bg-purple-900/50"
                >
                    <UseLocationIcon />
                    <span className="ml-3">{isDetecting ? 'Detecting...' : 'Use Current Location'}</span>
                    {isDetecting && <Spinner size="sm" />}
                </button>
                 {error && <p className="text-red-500 text-sm">{error}</p>}
                
                {searchTerm ? (
                    <div>
                        <h3 className="text-xl font-semibold mb-3">Search Results</h3>
                        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4 max-h-80 overflow-y-auto">
                            {filteredCities.length > 0 ? filteredCities.map(city => (
                                <button key={city} onClick={() => handleCitySelect(city)} className="text-left p-2 rounded-md hover:bg-gray-100 dark:hover:bg-brand-dark">
                                    {city}
                                </button>
                            )) : (
                                <p className="col-span-full text-gray-500">No cities found.</p>
                            )}
                        </div>
                    </div>
                ) : (
                    <>
                        <div>
                            <h3 className="text-xl font-semibold mb-4">Popular Cities</h3>
                            <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-5 gap-4">
                                {popularCities.map(city => (
                                    <button
                                        key={city.name}
                                        onClick={() => handleCitySelect(city.name)}
                                        className="flex flex-col items-center p-3 rounded-lg transition bg-purple-100 dark:bg-purple-900/50 hover:bg-purple-200 dark:hover:bg-purple-900"
                                    >
                                        {city.icon}
                                        <span className="mt-2 font-semibold text-sm text-brand-dark dark:text-gray-200">{city.name}</span>
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                             <h3 className="text-xl font-semibold mb-4">All Cities</h3>
                             <div className="flex flex-wrap gap-x-3 gap-y-1 mb-4">
                                {alphabet.map(letter => (
                                    <button
                                        key={letter}
                                        onClick={() => setSelectedLetter(letter)}
                                        className={`font-semibold text-lg ${selectedLetter === letter ? 'text-brand-red' : 'text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-white'}`}
                                    >
                                        {letter}
                                    </button>
                                ))}
                            </div>
                            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-x-4 gap-y-2 max-h-60 overflow-y-auto">
                                {filteredCities.length > 0 ? filteredCities.map(city => (
                                    <button key={city} onClick={() => handleCitySelect(city)} className="text-left p-1 rounded-md hover:bg-gray-100 dark:hover:bg-brand-dark text-gray-700 dark:text-gray-300">
                                        {city}
                                    </button>
                                )) : (
                                    <p className="col-span-full text-gray-500">No cities starting with "{selectedLetter}".</p>
                                )}
                            </div>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    );
};

export default LocationSelectionModal;
