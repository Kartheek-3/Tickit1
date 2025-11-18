import React, { useState, useMemo, useRef } from 'react';
import { useData } from '../../context/DataContext';
import { useNavigation } from '../../context/NavigationContext';
import { useLocation } from '../../context/LocationContext';
import Card from '../ui/Card';
import { Event, Artist } from '../../types';
import { getDistanceFromLatLonInKm } from '../../utils/geolocation';

// --- Local SVG Icons ---
const SlidersIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5 mr-1" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6h10M4 12h16M4 18h6" />
        <circle cx="8" cy="6" r="2" stroke="currentColor" fill="currentColor" transform="translate(-2, 0)"/>
        <circle cx="10" cy="18" r="2" stroke="currentColor" fill="currentColor" transform="translate(4, 0)"/>
    </svg>
);

const ChevronDownIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
    </svg>
);


const ArtistCircle: React.FC<{ artist: Artist }> = ({ artist }) => (
    <div className="flex-shrink-0 flex flex-col items-center text-center w-28">
        <img
            src={artist.imageUrl}
            alt={artist.name}
            className="w-24 h-24 rounded-full object-cover border-4 border-white dark:border-brand-gray shadow-lg"
        />
        <p className="mt-2 font-semibold text-sm truncate w-full">{artist.name}</p>
    </div>
);

const FilterButton: React.FC<{ label: string; isActive: boolean; onClick: () => void; [key: string]: any }> = ({ label, isActive, onClick, ...props }) => (
    <button
        onClick={onClick}
        className={`px-4 py-2 text-sm font-semibold rounded-lg border transition duration-200 transform hover:scale-105 active:scale-100
            ${isActive 
                ? 'bg-brand-red text-white border-brand-red shadow-md' 
                : 'bg-white dark:bg-brand-gray text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-brand-red disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:border-gray-300 dark:disabled:hover:border-gray-600'
            }`
        }
        {...props}
    >
        {label}
    </button>
);


const EventsView: React.FC = () => {
    const { events } = useData();
    const { setPage } = useNavigation();
    const { city, latitude, longitude } = useLocation();
    const [activeFilter, setActiveFilter] = useState<string>('all');
    const [selectedCategory, setSelectedCategory] = useState<string>('All Categories');
    const scrollContainerRef = useRef<HTMLDivElement>(null);

    const eventsInCity = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return events.filter(e => {
            const endDate = new Date(e.endDate);
            return e.city === city && endDate >= today;
        });
    }, [events, city]);

    const categories = useMemo(() => {
        const cats = new Set(eventsInCity.map(e => e.category.trim()));
        return ['All Categories', ...Array.from(cats).sort()];
    }, [eventsInCity]);

    const allArtistsInCity = useMemo((): Artist[] => {
        const artistsMap = new Map<string, Artist>();
        eventsInCity.forEach(event => {
            (event.artists || []).forEach(artist => {
                if (!artistsMap.has(artist.name)) {
                    artistsMap.set(artist.name, artist);
                }
            });
        });
        return Array.from(artistsMap.values());
    }, [eventsInCity]);

    const filteredEvents = useMemo(() => {
        let eventsToFilter = eventsInCity;

        // 1. Filter by category
        if (selectedCategory !== 'All Categories') {
            eventsToFilter = eventsToFilter.filter(event => event.category === selectedCategory);
        }

        // 2. Filter by date/distance (activeFilter)
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const todayStr = today.toISOString().split('T')[0];

        switch (activeFilter) {
            case 'today':
                return eventsToFilter.filter(event => event.startDate === todayStr);

            case 'tomorrow':
                const tomorrow = new Date(today);
                tomorrow.setDate(tomorrow.getDate() + 1);
                const tomorrowStr = tomorrow.toISOString().split('T')[0];
                return eventsToFilter.filter(event => event.startDate === tomorrowStr);

            case 'weekend':
                const dayOfWeek = today.getDay(); // 0=Sun, 6=Sat
                const saturday = new Date(today);
                saturday.setDate(today.getDate() + (6 - dayOfWeek + 7) % 7);
                const sunday = new Date(saturday);
                sunday.setDate(saturday.getDate() + 1);

                const weekendDates = new Set<string>();
                // If it's the weekend already, include today
                if (dayOfWeek === 6 || dayOfWeek === 0) {
                    weekendDates.add(todayStr);
                }
                weekendDates.add(saturday.toISOString().split('T')[0]);
                weekendDates.add(sunday.toISOString().split('T')[0]);
                
                return eventsToFilter.filter(event => weekendDates.has(event.startDate));

            case 'under_10km':
                if (latitude && longitude) {
                    return eventsToFilter.filter(event => {
                        if (event.lat && event.lng) {
                            const distance = getDistanceFromLatLonInKm(latitude, longitude, event.lat, event.lng);
                            return distance <= 10;
                        }
                        return false;
                    });
                }
                return []; // Return empty if location is not available

            case 'all':
            default:
                return eventsToFilter;
        }
    }, [eventsInCity, activeFilter, selectedCategory, latitude, longitude]);

    const handleScroll = (direction: 'left' | 'right') => {
        if (scrollContainerRef.current) {
            const scrollAmount = 300;
            scrollContainerRef.current.scrollBy({
                left: direction === 'left' ? -scrollAmount : scrollAmount,
                behavior: 'smooth',
            });
        }
    };

    const filterOptions = [
        { id: 'all', label: 'All' },
        { id: 'today', label: 'Today' },
        { id: 'tomorrow', label: 'Tomorrow' },
        { id: 'weekend', label: 'This Weekend' },
        { id: 'under_10km', label: 'Under 10 km' }
    ];

    return (
        <div className="space-y-12">
            {allArtistsInCity.length > 0 && (
                <section>
                    <div className="flex justify-between items-center mb-6">
                        <h2 className="text-3xl font-bold">Artists in your District</h2>
                        <div className="flex gap-2">
                             <button onClick={() => handleScroll('left')} className="p-3 rounded-full bg-gray-200 dark:bg-brand-gray hover:bg-gray-300 dark:hover:bg-gray-700 transition shadow-md">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                            </button>
                             <button onClick={() => handleScroll('right')} className="p-3 rounded-full bg-gray-200 dark:bg-brand-gray hover:bg-gray-300 dark:hover:bg-gray-700 transition shadow-md">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                            </button>
                        </div>
                    </div>
                    <div ref={scrollContainerRef} className="flex gap-6 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
                        {allArtistsInCity.map(artist => (
                            <ArtistCircle key={artist.name} artist={artist} />
                        ))}
                    </div>
                </section>
            )}

            <section>
                <div className="flex flex-wrap items-center gap-3 mb-8">
                    <div className="relative">
                        <select
                            value={selectedCategory}
                            onChange={(e) => setSelectedCategory(e.target.value)}
                            className="appearance-none bg-white dark:bg-brand-gray text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-brand-red px-4 py-2 pr-10 text-sm font-semibold rounded-lg border transition duration-200 focus:outline-none focus:ring-2 focus:ring-brand-red"
                            aria-label="Filter by category"
                        >
                            {categories.map(cat => (
                                <option key={cat} value={cat}>{cat}</option>
                            ))}
                        </select>
                        <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-gray-800 dark:text-gray-200">
                            <ChevronDownIcon className="h-5 w-5" />
                        </div>
                    </div>
                    {filterOptions.map(opt => (
                        <FilterButton
                            key={opt.id}
                            label={opt.label}
                            isActive={activeFilter === opt.id}
                            onClick={() => setActiveFilter(opt.id)}
                            {...(opt.id === 'under_10km' && { 
                                disabled: !latitude || !longitude, 
                                title: !latitude || !longitude ? "Enable location access to use this filter" : "" 
                            })}
                        />
                    ))}
                </div>

                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold">Events in {city}</h2>
                </div>

                {filteredEvents.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {filteredEvents.map(event => (
                            <Card 
                                key={event.id}
                                title={event.title}
                                subtitle={`${event.category} - ${event.location}`}
                                imageUrl={event.imageUrl}
                                onClick={() => setPage('events', { selectedId: event.id })}
                            />
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-10 text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-brand-gray rounded-lg">
                        <p className="text-lg">No events found matching your criteria in {city}.</p>
                        <p className="text-sm">Try selecting another filter or city.</p>
                    </div>
                )}
            </section>
        </div>
    );
};

export default EventsView;