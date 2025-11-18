import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useNavigation } from '../../context/NavigationContext';
import { useLocation } from '../../context/LocationContext';
import { useAuth } from '../../context/AuthContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Movie, Event, Restaurant } from '../../types';
import { BookmarkIcon } from '../../constants';

// A helper function to shuffle an array.
const shuffleArray = <T,>(array: readonly T[]): T[] => {
    const shuffled = [...array];
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }
    return shuffled;
};

type CarouselItem = (Movie | Event | Restaurant) & { itemType: 'movie' | 'event' | 'restaurant' };

const FeaturedCarousel: React.FC<{ items: CarouselItem[] }> = ({ items }) => {
    const { setPage } = useNavigation();
    const [currentIndex, setCurrentIndex] = useState(0);

    const goToNext = useCallback(() => {
        if (items.length === 0) return;
        setCurrentIndex(prev => (prev + 1) % items.length);
    }, [items.length]);

    const goToPrev = () => {
        if (items.length === 0) return;
        setCurrentIndex(prev => (prev - 1 + items.length) % items.length);
    };

    const goToSlide = (index: number) => {
        setCurrentIndex(index);
    };
    
    useEffect(() => {
        if (items.length > 1) {
            const interval = setInterval(goToNext, 5000); // Autoplay every 5 seconds
            return () => clearInterval(interval); // Cleanup on unmount
        }
    }, [items, goToNext]);
    
    if (items.length === 0) return null;

    const handleBookNow = (item: CarouselItem) => {
        switch (item.itemType) {
            case 'movie':
                setPage('movies', { selectedId: item.id });
                break;
            case 'event':
                setPage('events', { selectedId: item.id });
                break;
            case 'restaurant':
                setPage('dining', { selectedId: item.id });
                break;
        }
    };

    return (
        <div className="relative w-full h-[50vh] md:h-[70vh] rounded-lg overflow-hidden shadow-2xl mb-16">
            {/* Slide container */}
            <div 
                className="flex transition-transform duration-700 ease-in-out h-full"
                style={{ transform: `translateX(-${currentIndex * 100}%)` }}
            >
                {items.map((item) => {
                    const title = 'title' in item ? item.title : item.name;
                    const imageUrl = 'imageUrl' in item ? item.imageUrl : (item as Restaurant).imageUrls[0];
                    let subtitle = '';
                    if (item.itemType === 'movie') subtitle = (item as Movie).genre;
                    else if (item.itemType === 'event') subtitle = (item as Event).category;
                    else if (item.itemType === 'restaurant') subtitle = (item as Restaurant).cuisine;

                    return (
                        <div key={`${item.itemType}-${item.id}`} className="relative w-full flex-shrink-0 h-full">
                            <img 
                                src={imageUrl} 
                                alt={title} 
                                className="w-full h-full object-cover object-center"
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-transparent"></div>
                            <div className="absolute inset-0 flex flex-col justify-end p-8 md:p-12 text-white">
                                <h2 className="text-4xl md:text-6xl font-bold drop-shadow-lg">{title}</h2>
                                <p className="text-lg md:text-xl mt-2 text-gray-300 drop-shadow-md">{subtitle}</p>
                                <div className="mt-6">
                                    <Button onClick={() => handleBookNow(item)} className="text-lg px-8 py-3">
                                        Book Now
                                    </Button>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>

            {/* Navigation Arrows */}
            {items.length > 1 && (
                <>
                    <button onClick={goToPrev} className="absolute top-1/2 -translate-y-1/2 left-4 bg-black/50 hover:bg-black/70 p-2 rounded-full transition text-white z-10 shadow-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" /></svg>
                    </button>
                    <button onClick={goToNext} className="absolute top-1/2 -translate-y-1/2 right-4 bg-black/50 hover:bg-black/70 p-2 rounded-full transition text-white z-10 shadow-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-8 w-8" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" /></svg>
                    </button>
                    {/* Indicators */}
                    <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex space-x-2 z-10">
                        {items.map((_, index) => (
                            <button 
                                key={index}
                                onClick={() => goToSlide(index)}
                                className={`w-3 h-3 rounded-full transition ${currentIndex === index ? 'bg-white' : 'bg-white/50'}`}
                                aria-label={`Go to slide ${index + 1}`}
                            />
                        ))}
                    </div>
                </>
            )}
        </div>
    );
};


const HomePage: React.FC = () => {
    const { movies, events, restaurants, theatres, toggleWatchlist } = useData();
    const { setPage } = useNavigation();
    const { city } = useLocation();
    const { user, isAuthenticated, openAuthModal } = useAuth();
    
    // Filter data based on selected city
    const theatresInCity = useMemo(() => theatres.filter(t => t.city === city), [theatres, city]);
    const theatreNamesInCity = useMemo(() => new Set(theatresInCity.map(t => t.name)), [theatresInCity]);

    const moviesInCity = useMemo(() => {
        const now = new Date();
        return movies.filter(m => 
            Array.isArray(m.showtimes) && m.showtimes.some(st => {
                const showDateTime = new Date(`${st.date}T${st.time}`);
                return theatreNamesInCity.has(st.theatreName) && showDateTime >= now;
            })
        );
    }, [movies, theatreNamesInCity]);
    
    const eventsInCity = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0); // Compare against the start of today
        return events.filter(e => {
            const endDate = new Date(e.endDate);
            return e.city === city && endDate >= today;
        });
    }, [events, city]);
    
    const restaurantsInCity = useMemo(() => restaurants.filter(r => r.city === city), [restaurants, city]);

    const featuredItems = useMemo(() => {
        const featuredMovies = moviesInCity.filter(m => m.isFeatured);
        const featuredEvents = eventsInCity.filter(e => e.isFeatured);
        const featuredRestaurants = restaurantsInCity.filter(r => r.isFeatured);

        return shuffleArray([
            ...featuredMovies.map(item => ({ ...item, itemType: 'movie' as const })),
            ...featuredEvents.map(item => ({ ...item, itemType: 'event' as const })),
            ...featuredRestaurants.map(item => ({ ...item, itemType: 'restaurant' as const })),
        ]);
    }, [moviesInCity, eventsInCity, restaurantsInCity]);

    // Shuffle the filtered data to show random items on each load
    const shuffledMoviesInCity = useMemo(() => shuffleArray(moviesInCity), [moviesInCity]);
    const shuffledEventsInCity = useMemo(() => shuffleArray(eventsInCity), [eventsInCity]);
    const shuffledRestaurantsInCity = useMemo(() => shuffleArray(restaurantsInCity), [restaurantsInCity]);
    
    const CenteredMessage: React.FC<{ children: React.ReactNode }> = ({ children }) => (
        <div className="text-center py-10 text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-brand-gray rounded-lg">
            {children}
        </div>
    );

    return (
        <div className="space-y-16">
            {/* Carousel Section */}
            {featuredItems.length > 0 ? (
                <FeaturedCarousel items={featuredItems} />
            ) : (
                <div className="relative w-full h-[50vh] md:h-[70vh] rounded-lg bg-gray-200 dark:bg-brand-gray flex flex-col justify-center items-center text-center p-4">
                     <h2 className="text-3xl font-bold text-gray-700 dark:text-gray-300">Welcome to Tickit!</h2>
                     <p className="mt-2 text-lg text-gray-500 dark:text-gray-400">No featured content in {city}. <br/>Admins can feature items from their management panels.</p>
                </div>
            )}
            
            {/* Recommended Movies */}
            <section>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold">Recommended Movies</h2>
                    <Button variant="secondary" onClick={() => setPage('movies')}>View All</Button>
                </div>
                {shuffledMoviesInCity.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {shuffledMoviesInCity.slice(0, 4).map(movie => {
                            const isMovieWatchlisted = user ? user.watchlist.some(item => item.id === movie.id) : false;
                            
                            const today = new Date();
                            today.setHours(0, 0, 0, 0);
                            const releaseDate = new Date(movie.releaseDate + 'T00:00:00');
                        
                            const badge = releaseDate > today ? (
                                <div className="bg-blue-500/80 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg backdrop-blur-sm">
                                    Releasing {releaseDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                                </div>
                            ) : (
                                <div className="bg-brand-red/80 text-white text-xs font-bold uppercase px-3 py-1 rounded-full shadow-lg backdrop-blur-sm">
                                    Now Showing
                                </div>
                            );

                            return (
                                <Card 
                                    key={movie.id}
                                    title={movie.title}
                                    subtitle={movie.genre}
                                    imageUrl={movie.imageUrl}
                                    rating={movie.rating}
                                    onClick={() => setPage('movies', { selectedId: movie.id })}
                                    badge={badge}
                                    extraAction={
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation(); // Prevent card click
                                                if (!isAuthenticated) {
                                                    openAuthModal();
                                                    return;
                                                }
                                                toggleWatchlist(movie.id);
                                            }}
                                            className={`p-2 rounded-full transition ${isMovieWatchlisted ? 'text-brand-red bg-red-500/20' : 'text-white/80 bg-black/50 hover:bg-black/70'}`}
                                            aria-label={isMovieWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
                                        >
                                            <BookmarkIcon isWatchlisted={isMovieWatchlisted} />
                                        </button>
                                    }
                                />
                            );
                        })}
                    </div>
                ) : (
                    <CenteredMessage>
                        <p>There are currently no recommended movies in {city}.</p>
                    </CenteredMessage>
                )}
            </section>

            {/* Upcoming Events */}
            <section>
                <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold">Upcoming Events</h2>
                    <Button variant="secondary" onClick={() => setPage('events')}>View All</Button>
                </div>
                 {shuffledEventsInCity.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {shuffledEventsInCity.slice(0, 3).map(event => (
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
                    <CenteredMessage>
                        <p>No upcoming events found in {city}. Check back soon!</p>
                    </CenteredMessage>
                 )}
            </section>

            {/* Top Restaurants */}
            <section>
                 <div className="flex justify-between items-center mb-6">
                    <h2 className="text-3xl font-bold">Top Restaurants</h2>
                    <Button variant="secondary" onClick={() => setPage('dining')}>View All</Button>
                </div>
                {shuffledRestaurantsInCity.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {shuffledRestaurantsInCity.slice(0, 3).map(restaurant => (
                            <Card 
                                key={restaurant.id}
                                title={restaurant.name}
                                subtitle={restaurant.cuisine}
                                imageUrl={restaurant.imageUrls[0]}
                                rating={restaurant.rating}
                                onClick={() => setPage('dining', { selectedId: restaurant.id })}
                            />
                        ))}
                    </div>
                ) : (
                    <CenteredMessage>
                        <p>No top-rated restaurants found in {city} at the moment.</p>
                    </CenteredMessage>
                )}
            </section>
        </div>
    );
};

export default HomePage;
