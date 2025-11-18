import React, { useState, useMemo, useEffect } from 'react';
import { useData } from '../../context/DataContext';
import { useLocation } from '../../context/LocationContext';
import { useNavigation } from '../../context/NavigationContext';
import { Restaurant } from '../../types';
import { getDistanceFromLatLonInKm } from '../../utils/geolocation';
import Button from '../ui/Button';
import { StarIcon } from '../../constants';

type RestaurantWithDistance = Restaurant & { distance: number | null };

const initialFiltersState = {
    allowsBooking: false,
    within5km: false,
    rating4plus: false,
    isPureVeg: false,
    servesAlcohol: false,
    cuisine: 'All',
    priceRange: 'Any',
    amenities: [] as string[],
};

// --- New Restaurant Card Component ---
const RestaurantCard: React.FC<{ restaurant: RestaurantWithDistance }> = ({ restaurant }) => {
    const { setPage } = useNavigation();
    const [currentImageIndex, setCurrentImageIndex] = useState(0);

    const nextImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentImageIndex(prev => (prev + 1) % restaurant.imageUrls.length);
    };

    const prevImage = (e: React.MouseEvent) => {
        e.stopPropagation();
        setCurrentImageIndex(prev => (prev - 1 + restaurant.imageUrls.length) % restaurant.imageUrls.length);
    };

    return (
        <div 
            className="bg-white dark:bg-brand-gray rounded-2xl overflow-hidden cursor-pointer transform hover:-translate-y-1 transition-transform duration-300 shadow-lg hover:shadow-2xl group border border-gray-200 dark:border-gray-700 flex flex-col"
            onClick={() => setPage('dining', { selectedId: restaurant.id })}
        >
            <div className="relative h-56">
                <img 
                    src={restaurant.imageUrls[currentImageIndex]} 
                    alt={restaurant.name} 
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
                
                {restaurant.imageUrls.length > 1 && (
                    <>
                        <button onClick={prevImage} className="absolute top-1/2 -translate-y-1/2 left-2 bg-black/60 hover:bg-black/80 p-2 rounded-full text-white z-10 opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M15 19l-7-7 7-7" /></svg>
                        </button>
                        <button onClick={nextImage} className="absolute top-1/2 -translate-y-1/2 right-2 bg-black/60 hover:bg-black/80 p-2 rounded-full text-white z-10 opacity-0 group-hover:opacity-100 transition-opacity shadow-md">
                             <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M9 5l7 7-7 7" /></svg>
                        </button>
                        <div className="absolute bottom-2 left-1/2 -translate-x-1/2 flex space-x-1.5 z-10">
                            {restaurant.imageUrls.map((_, index) => (
                                <div key={index} className={`w-2 h-2 rounded-full ${currentImageIndex === index ? 'bg-white' : 'bg-white/50'}`} />
                            ))}
                        </div>
                    </>
                )}
            </div>
            <div className="p-4 flex-grow flex flex-col">
                <div className="flex justify-between items-start mb-2">
                    <h3 className="text-xl font-bold truncate pr-2 group-hover:text-brand-red">{restaurant.name}</h3>
                    <div className="flex-shrink-0 bg-green-700 text-white text-sm font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                        {restaurant.rating.toFixed(1)} <StarIcon className="w-3 h-3"/>
                    </div>
                </div>

                <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400 mb-2">
                    <p className="truncate pr-2">{restaurant.cuisine}</p>
                    <p className="flex-shrink-0">₹{restaurant.priceForTwo} for two</p>
                </div>
                 <div className="flex justify-between items-center text-sm text-gray-500 dark:text-gray-400 mb-4">
                    <p className="truncate pr-2">{restaurant.location}</p>
                    {restaurant.distance !== null && <p className="flex-shrink-0">{restaurant.distance.toFixed(1)} km</p>}
                </div>

                <div className="flex-grow space-y-1 my-2">
                    {restaurant.tags?.map(tag => (
                        <div key={tag} className="flex items-center text-xs text-gray-600 dark:text-gray-300">
                             <svg className="w-4 h-4 mr-2 text-gray-400" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" /></svg>
                            {tag}
                        </div>
                    ))}
                </div>

                <div className="mt-auto pt-3 border-t border-gray-200 dark:border-gray-600 space-y-2">
                    {(restaurant.offers || []).map((offer, index) => (
                        offer.type === 'main' ? (
                            <div key={index} className="flex items-center text-sm font-semibold bg-green-100 dark:bg-green-900/50 text-green-800 dark:text-green-300 p-2 rounded-lg">
                                <svg className="w-5 h-5 mr-2" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v13m0-13V6a2 2 0 112 2h-2zm0 0V5.5A2.5 2.5 0 109.5 8H12zm-7 4h14M5 12a2 2 0 110-4h14a2 2 0 110 4M5 12v7a2 2 0 002 2h10a2 2 0 002-2v-7" /></svg>
                                {offer.text}
                            </div>
                        ) : (
                            <div key={index} className="flex items-center text-xs font-semibold bg-blue-100 dark:bg-blue-900/50 text-blue-800 dark:text-blue-300 p-2 rounded-lg">
                                <svg className="w-4 h-4 mr-2" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>
                                {offer.text}
                            </div>
                        )
                    ))}
                </div>
            </div>
        </div>
    );
};

const DiningView: React.FC = () => {
    const { restaurants } = useData();
    const { city, latitude, longitude } = useLocation();
    const { setPage } = useNavigation();

    // Filters State
    const [filters, setFilters] = useState(initialFiltersState);
    const [sortOrder, setSortOrder] = useState('default');
    const [visibleCount, setVisibleCount] = useState(9); // For "Show More"

    // Dynamically generate filter options
    const allCuisines = useMemo(() => ['All', ...Array.from(new Set(restaurants.map(r => r.cuisine).filter(Boolean))).sort()], [restaurants]);
    const allAmenities = useMemo(() => {
        const amenitySet = new Set<string>();
        restaurants.forEach(r => r.tags?.forEach(tag => amenitySet.add(tag)));
        return Array.from(amenitySet).sort();
    }, [restaurants]);

    const priceRanges = {
        'Any': 'Any Price',
        '<500': 'Less than ₹500',
        '500-1000': '₹500 to ₹1000',
        '>1000': 'More than ₹1000'
    };


    const restaurantsWithDistance = useMemo((): RestaurantWithDistance[] => {
        return restaurants.map(r => ({
            ...r,
            distance: (latitude && longitude && r.lat && r.lng)
                ? getDistanceFromLatLonInKm(latitude, longitude, r.lat, r.lng)
                : null
        }));
    }, [restaurants, latitude, longitude]);
    
    const restaurantsInCity = useMemo(() => {
        return restaurantsWithDistance.filter(r => r.city === city);
    }, [restaurantsWithDistance, city]);

    const heroImageUrl = useMemo(() => {
        if (restaurantsInCity.length > 0) {
            // Use a simple hashing function on the city name to pick a consistent "random" index.
            // This makes the image stable for a city but different between cities.
            const cityHash = city.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
            const randomIndex = cityHash % restaurantsInCity.length;
            const selectedRestaurant = restaurantsInCity[randomIndex];
            
            // Ensure the selected restaurant and its image URLs are valid
            if (selectedRestaurant && selectedRestaurant.imageUrls && selectedRestaurant.imageUrls.length > 0) {
                return selectedRestaurant.imageUrls[0];
            }
        }
        // Return null if no restaurants are in the city or if there's an issue
        return null;
    }, [restaurantsInCity, city]);
    
    const filteredRestaurants = useMemo(() => {
        let processed = [...restaurantsInCity];

        // Apply toggle filters
        if (filters.allowsBooking) processed = processed.filter(r => r.allowsBooking);
        if (filters.within5km) processed = processed.filter(r => r.distance !== null && r.distance <= 5);
        if (filters.rating4plus) processed = processed.filter(r => r.rating >= 4);
        if (filters.isPureVeg) processed = processed.filter(r => r.isPureVeg);
        if (filters.servesAlcohol) processed = processed.filter(r => r.servesAlcohol);
        
        // Apply granular filters
        if (filters.cuisine !== 'All') {
            processed = processed.filter(r => r.cuisine === filters.cuisine);
        }

        if (filters.priceRange !== 'Any') {
            switch(filters.priceRange) {
                case '<500': processed = processed.filter(r => r.priceForTwo < 500); break;
                case '500-1000': processed = processed.filter(r => r.priceForTwo >= 500 && r.priceForTwo <= 1000); break;
                case '>1000': processed = processed.filter(r => r.priceForTwo > 1000); break;
                default: break;
            }
        }
        
        if (filters.amenities.length > 0) {
            processed = processed.filter(r => filters.amenities.every(amenity => r.tags?.includes(amenity)));
        }

        // Apply sort order
        processed.sort((a, b) => {
            switch (sortOrder) {
                case 'rating_high_to_low': return b.rating - a.rating;
                case 'cost_high_to_low': return b.priceForTwo - a.priceForTwo;
                case 'cost_low_to_high': return a.priceForTwo - b.priceForTwo;
                default: return 0; // default order or relevance
            }
        });

        return processed;
    }, [restaurantsInCity, filters, sortOrder]);

    useEffect(() => {
        setVisibleCount(9); // Reset pagination on filter change
    }, [filters, sortOrder, city]);
    
    const handleFilterChange = (key: keyof typeof filters, value: any) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };
    
    const handleAmenityChange = (amenity: string) => {
        setFilters(prev => ({
            ...prev,
            amenities: prev.amenities.includes(amenity)
                ? prev.amenities.filter(a => a !== amenity)
                : [...prev.amenities, amenity]
        }));
    };

    const simpleFilterOptions: { key: keyof typeof filters, label: string }[] = [
        { key: 'allowsBooking', label: 'Book a table' },
        { key: 'within5km', label: 'Within 5km' },
        { key: 'rating4plus', label: 'Rating 4+' },
        { key: 'isPureVeg', label: 'Pure Veg' },
        { key: 'servesAlcohol', label: 'Serves Alcohol' }
    ];

    return (
        <div className="space-y-12">
            {/* Hero Section */}
            {heroImageUrl ? (
                <div className="relative h-72 rounded-2xl overflow-hidden -mt-8 -mx-4">
                    <img src={heroImageUrl} alt={`Dining experience in ${city}`} className="w-full h-full object-cover"/>
                    <div className="absolute inset-0 bg-black/60 flex items-end p-8 md:p-12">
                        <h1 className="text-5xl md:text-6xl font-bold text-white drop-shadow-lg">Dining out restaurants in {city}</h1>
                    </div>
                </div>
            ) : (
                 <div className="-mt-8 -mx-4">
                    <div className="p-8 md:p-12">
                        <h1 className="text-5xl md:text-6xl font-bold text-brand-dark dark:text-white">Dining out restaurants in {city}</h1>
                    </div>
                </div>
            )}

            {/* Filters */}
            <div className="p-4 bg-gray-100 dark:bg-brand-gray rounded-lg space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                    <select 
                        value={sortOrder}
                        onChange={e => setSortOrder(e.target.value)}
                        className="bg-white dark:bg-brand-dark p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold"
                    >
                        <option value="default">Sort By</option>
                        <option value="rating_high_to_low">Rating: High to Low</option>
                        <option value="cost_high_to_low">Cost: High to Low</option>
                        <option value="cost_low_to_high">Cost: Low to High</option>
                    </select>
                    <select 
                        value={filters.cuisine}
                        onChange={e => handleFilterChange('cuisine', e.target.value)}
                        className="bg-white dark:bg-brand-dark p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold"
                    >
                        {allCuisines.map(c => <option key={c} value={c}>{c === 'All' ? 'All Cuisines' : c}</option>)}
                    </select>
                     <select 
                        value={filters.priceRange}
                        onChange={e => handleFilterChange('priceRange', e.target.value)}
                        className="bg-white dark:bg-brand-dark p-2.5 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold"
                    >
                        {Object.entries(priceRanges).map(([key, label]) => <option key={key} value={key}>{label}</option>)}
                    </select>
                    <Button variant="secondary" onClick={() => setFilters(initialFiltersState)}>Reset Filters</Button>
                </div>
                 <div className="flex flex-wrap items-center gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                    <span className="font-semibold text-sm">Quick Filters:</span>
                    {simpleFilterOptions.map(opt => (
                        <button 
                            key={opt.key}
                            onClick={() => handleFilterChange(opt.key, !filters[opt.key])}
                            className={`px-4 py-2 text-sm font-semibold rounded-lg border transition duration-200 transform hover:scale-105 active:scale-100
                                ${filters[opt.key] 
                                    ? 'bg-brand-red text-white border-brand-red'
                                    : 'bg-white dark:bg-brand-dark text-gray-700 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:border-brand-red'
                                }`
                            }
                        >
                            {opt.label}
                        </button>
                    ))}
                 </div>
                 <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                     <span className="font-semibold text-sm">Amenities:</span>
                     <div className="flex flex-wrap items-center gap-3 mt-2">
                        {allAmenities.map(amenity => (
                             <label key={amenity} className="flex items-center gap-2 cursor-pointer p-2 rounded-lg hover:bg-gray-200 dark:hover:bg-brand-dark">
                                <input 
                                    type="checkbox"
                                    checked={filters.amenities.includes(amenity)}
                                    onChange={() => handleAmenityChange(amenity)}
                                    className="h-4 w-4 rounded text-brand-red bg-brand-gray border-gray-500 focus:ring-brand-red"
                                />
                                <span className="text-sm">{amenity}</span>
                            </label>
                        ))}
                     </div>
                 </div>
            </div>

            {/* Restaurant Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
                {filteredRestaurants.slice(0, visibleCount).map(restaurant => (
                    <RestaurantCard key={restaurant.id} restaurant={restaurant} />
                ))}
            </div>

            {filteredRestaurants.length === 0 && (
                 <div className="text-center py-10 text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-brand-gray rounded-lg">
                    <p className="text-lg">No restaurants found matching your criteria in {city}.</p>
                    <p className="text-sm">Try adjusting your filters or selecting another city.</p>
                </div>
            )}

            {visibleCount < filteredRestaurants.length && (
                <div className="text-center">
                    <Button variant="secondary" onClick={() => setVisibleCount(prev => prev + 6)}>Show More</Button>
                </div>
            )}

            {/* Discover Section */}
            <div className="bg-gray-100 dark:bg-brand-gray p-8 rounded-2xl text-center">
                <h2 className="text-3xl font-bold mb-2">Discover Your Perfect Dining Experience in {city}</h2>
                <p className="max-w-3xl mx-auto text-gray-600 dark:text-gray-400">
                    Looking for the best restaurants in {city}? Whether you're craving local delicacies or international cuisine, explore a wide array of dining options to suit every taste. From cozy cafes to upscale eateries, restaurants in {city} offer a perfect blend of flavor and ambiance. Enjoy delicious meals crafted by skilled chefs, using only the freshest ingredients. Whether you're planning a casual outing or a special celebration, the diverse restaurant scene in {city} ensures an unforgettable dining experience.
                </p>
            </div>
        </div>
    );
};

export default DiningView;