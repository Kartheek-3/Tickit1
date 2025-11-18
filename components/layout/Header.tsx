import React, { useState, useMemo, useEffect } from 'react';
import { useNavigation } from '../../context/NavigationContext';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLocation } from '../../context/LocationContext';
import { useData } from '../../context/DataContext';
import Button from '../ui/Button';
import { Page, Movie, Event, Restaurant } from '../../types';
import Logo from '../ui/Logo';

const SunIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 3v1m0 16v1m9-9h-1M4 12H3m15.364 6.364l-.707-.707M6.343 6.343l-.707-.707m12.728 0l-.707.707M6.343 17.657l-.707.707M12 18a6 6 0 100-12 6 6 0 000 12z" />
    </svg>
);

const MoonIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20.354 15.354A9 9 0 018.646 3.646 9.003 9.003 0 0012 21a9.003 9.003 0 008.354-5.646z" />
    </svg>
);

const MenuIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
    </svg>
);

const XIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
    </svg>
);

const HomeIcon: React.FC<{ className?: string }> = ({ className = "h-6 w-6" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
    </svg>
);

const LocationIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 21l-4.95-6.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
    </svg>
);

const ChevronDownIcon: React.FC<{ className?: string }> = ({ className }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
    </svg>
);

const SearchIcon: React.FC<{ className?: string }> = ({ className = "h-5 w-5 text-gray-400" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);

const FilmIcon: React.FC<{ className?: string }> = ({ className = "h-4 w-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M7 4v16M17 4v16M3 8h4m10 0h4M3 12h18M3 16h4m10 0h4M4 20h16a1 1 0 001-1V5a1 1 0 00-1-1H4a1 1 0 00-1 1v14a1 1 0 001 1z" />
    </svg>
);

const TicketIcon: React.FC<{ className?: string }> = ({ className = "h-4 w-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth={2}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 002 2h3a2 2 0 002-2V7a2 2 0 00-2-2H5zM5 14a2 2 0 00-2 2v3a2 2 0 002 2h3a2 2 0 002-2v-3a2 2 0 00-2-2H5z" />
    </svg>
);

const UtensilIcon: React.FC<{ className?: string }> = ({ className = "h-4 w-4" }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 19V5M12 5C10.3431 5 9 6.34315 9 8C9 9.65685 10.3431 11 12 11M12 5C13.6569 5 15 6.34315 15 8C15 9.65685 13.6569 11 12 11M9 8V5M15 8V5" />
    </svg>
);

/**
 * A component that highlights a substring within a text.
 */
const Highlight: React.FC<{ text: string, highlight: string }> = ({ text, highlight }) => {
    if (!highlight.trim()) {
        return <span>{text}</span>;
    }
    const regex = new RegExp(`(${highlight})`, 'gi');
    const parts = text.split(regex);

    return (
        <span>
            {parts.map((part, i) =>
                regex.test(part) ? (
                    <strong key={i} className="font-bold text-brand-red bg-red-500/10 rounded-sm">
                        {part}
                    </strong>
                ) : (
                    part
                )
            )}
        </span>
    );
};

// --- ENHANCED SCORING LOGIC ---

/**
 * Calculates a relevance score for a single text string against a search term.
 * Higher scores indicate a better match.
 */
const calculateTextScore = (text: string, searchTerm: string): number => {
    if (!text || !searchTerm) return 0;

    const lowerText = text.toLowerCase();
    const lowerSearchTerm = searchTerm.toLowerCase();

    if (lowerText === lowerSearchTerm) return 100; // Exact match
    if (lowerText.startsWith(lowerSearchTerm)) return 50; // Starts with
    if (lowerText.includes(lowerSearchTerm)) return 20; // Includes

    // Fuzzy match for typos by checking word prefixes
    const textWords = lowerText.split(' ');
    const searchWords = lowerSearchTerm.split(' ');
    let wordScore = 0;
    for (const sWord of searchWords) {
        for (const tWord of textWords) {
            if (tWord.startsWith(sWord)) {
                wordScore += 5;
            }
        }
    }
    return wordScore;
};

/**
 * Calculates a comprehensive relevance score for a movie based on title, synopsis, and cast.
 * Weights are applied to prioritize matches in more important fields.
 */
const calculateMovieScore = (movie: Movie, searchTerm: string): number => {
    const term = searchTerm.toLowerCase();
    if (!term) return 0;

    // Score from title (highest weight)
    const titleScore = calculateTextScore(movie.title, term) * 3;

    // Score from synopsis (lower weight)
    const synopsisScore = calculateTextScore(movie.synopsis, term);

    // Score from cast names (medium weight)
    const castScore = (movie.cast || []).reduce((acc, actor) => {
        return acc + calculateTextScore(actor.name, term);
    }, 0) * 2;
    
    return titleScore + synopsisScore + castScore;
};


const SearchResultCategory: React.FC<{ title: string; icon: React.ReactNode; children: React.ReactNode }> = ({ title, icon, children }) => (
    <div>
        <div className="flex items-center gap-2 px-3 py-1 text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wider">
            {icon}
            <span>{title}</span>
        </div>
        <ul className="divide-y divide-gray-200 dark:divide-gray-700">{children}</ul>
    </div>
);


const GlobalSearch: React.FC<{ onResultClick: () => void, isMobile?: boolean }> = ({ onResultClick, isMobile = false }) => {
    const { movies, events, restaurants, theatres } = useData();
    const { setPage } = useNavigation();
    const { city } = useLocation();
    const [searchTerm, setSearchTerm] = useState('');

    // Filter data based on selected city
    const theatresInCity = useMemo(() => theatres.filter(t => t.city === city), [theatres, city]);
    const theatreNamesInCity = useMemo(() => new Set(theatresInCity.map(t => t.name)), [theatresInCity]);

    const moviesInCity = useMemo(() => movies.filter(m => 
        // Fix: Corrected property from 'theatre' to 'theatreName' to match MovieShowtime type.
        Array.isArray(m.showtimes) && m.showtimes.some(st => theatreNamesInCity.has(st.theatreName))
    ), [movies, theatreNamesInCity]);
    
    const eventsInCity = useMemo(() => events.filter(e => e.city === city), [events, city]);
    
    const restaurantsInCity = useMemo(() => restaurants.filter(r => r.city === city), [restaurants, city]);

    const [searchResults, setSearchResults] = useState<{
        movies: Movie[];
        events: Event[];
        restaurants: Restaurant[];
    }>({ movies: [], events: [], restaurants: [] });

    useEffect(() => {
        if (searchTerm.trim() === '') {
            setSearchResults({ movies: [], events: [], restaurants: [] });
            return;
        }

        const lowercasedTerm = searchTerm.toLowerCase();

        const scoredMovies = moviesInCity
            .map(movie => ({ ...movie, score: calculateMovieScore(movie, lowercasedTerm) }))
            .filter(movie => movie.score > 0)
            .sort((a, b) => b.score - a.score);

        const scoredEvents = eventsInCity
            .map(event => ({ ...event, score: calculateTextScore(event.title, lowercasedTerm) }))
            .filter(event => event.score > 0)
            .sort((a, b) => b.score - a.score);

        const scoredRestaurants = restaurantsInCity
            .map(restaurant => ({ ...restaurant, score: calculateTextScore(restaurant.name, lowercasedTerm) }))
            .filter(restaurant => restaurant.score > 0)
            .sort((a, b) => b.score - a.score);

        setSearchResults({
            movies: scoredMovies,
            events: scoredEvents,
            restaurants: scoredRestaurants,
        });
    }, [searchTerm, moviesInCity, eventsInCity, restaurantsInCity]);
    
    // Fix: Change id type from number to string
    const handleResultClick = (page: 'movies' | 'events' | 'dining', id: string) => {
        setPage(page, { selectedId: id });
        setSearchTerm('');
        onResultClick(); // Close mobile menu if open
    };

    const hasResults = searchResults.movies.length > 0 || searchResults.events.length > 0 || searchResults.restaurants.length > 0;

    const searchInput = (
        <div className="relative w-full">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <SearchIcon className="h-5 w-5 text-gray-500 dark:text-gray-400" />
            </div>
            <input
                type="text"
                placeholder="Search..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-gray-100 dark:bg-brand-dark text-brand-dark dark:text-white p-2 pl-10 rounded-lg border-2 border-transparent focus:outline-none focus:ring-2 focus:ring-brand-red focus:border-transparent transition"
            />
        </div>
    );
    
    const resultsDropdown = (
        <div className={`absolute top-full mt-2 w-full bg-white dark:bg-brand-gray rounded-lg shadow-lg text-left z-20 max-h-96 overflow-y-auto border border-gray-200 dark:border-gray-700 ${isMobile ? '' : 'min-w-[400px]'}`}>
            {hasResults ? (
                <div className="space-y-2 p-2">
                    {searchResults.movies.length > 0 && (
                        <SearchResultCategory title="Movies" icon={<FilmIcon />}>
                            {searchResults.movies.slice(0, 3).map(movie => (
                                <li key={`movie-${movie.id}`} onClick={() => handleResultClick('movies', movie.id)} className="flex items-center p-3 hover:bg-gray-100 dark:hover:bg-brand-dark rounded-md cursor-pointer">
                                    <img src={movie.imageUrl} alt={movie.title} className="w-10 h-16 object-cover rounded-sm mr-4"/>
                                    <div>
                                        <p className="font-semibold">
                                            <Highlight text={movie.title} highlight={searchTerm} />
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Movie</p>
                                    </div>
                                </li>
                            ))}
                        </SearchResultCategory>
                    )}
                    {searchResults.events.length > 0 && (
                         <SearchResultCategory title="Events" icon={<TicketIcon />}>
                            {searchResults.events.slice(0, 3).map(event => (
                                <li key={`event-${event.id}`} onClick={() => handleResultClick('events', event.id)} className="flex items-center p-3 hover:bg-gray-100 dark:hover:bg-brand-dark rounded-md cursor-pointer">
                                    <img src={event.imageUrl} alt={event.title} className="w-16 h-10 object-cover rounded-sm mr-4"/>
                                    <div>
                                        <p className="font-semibold">
                                             <Highlight text={event.title} highlight={searchTerm} />
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Event</p>
                                    </div>
                                </li>
                            ))}
                        </SearchResultCategory>
                    )}
                    {searchResults.restaurants.length > 0 && (
                         <SearchResultCategory title="Restaurants" icon={<UtensilIcon />}>
                            {searchResults.restaurants.slice(0, 3).map(restaurant => (
                                <li key={`restaurant-${restaurant.id}`} onClick={() => handleResultClick('dining', restaurant.id)} className="flex items-center p-3 hover:bg-gray-100 dark:hover:bg-brand-dark rounded-md cursor-pointer">
                                    <img src={restaurant.imageUrls[0]} alt={restaurant.name} className="w-16 h-10 object-cover rounded-sm mr-4"/>
                                    <div>
                                        <p className="font-semibold">
                                             <Highlight text={restaurant.name} highlight={searchTerm} />
                                        </p>
                                        <p className="text-xs text-gray-500 dark:text-gray-400">Restaurant</p>
                                    </div>
                                </li>
                            ))}
                        </SearchResultCategory>
                    )}
                </div>
            ) : (
                <p className="p-4 text-center text-gray-500 dark:text-gray-400">No results found for "{searchTerm}"</p>
            )}
        </div>
    );

    return (
        <div className={`relative ${isMobile ? 'w-full' : 'w-full max-w-xs lg:max-w-md'}`}>
            {searchInput}
            {searchTerm && resultsDropdown}
        </div>
    );
};


const Header: React.FC = () => {
    const { page, setPage } = useNavigation();
    const { isAuthenticated, user, logout, openAuthModal } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const { city, openLocationSelection } = useLocation();
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const navItems: { id: Page, label: string, icon: React.ReactNode }[] = [
        { id: 'home', label: 'Home', icon: <HomeIcon className="w-6 h-6" /> },
        { id: 'movies', label: 'Movies', icon: <FilmIcon className="w-6 h-6" /> },
        { id: 'events', label: 'Events', icon: <TicketIcon className="w-6 h-6" /> },
        { id: 'dining', label: 'Dining', icon: <UtensilIcon className="w-6 h-6" /> },
    ];

    const handleMobileLinkClick = (page: Page, params?: any) => {
        setPage(page, params);
        setIsMobileMenuOpen(false);
    };

    const handleAuthClick = () => {
        openAuthModal();
        setIsMobileMenuOpen(false);
    }
    
    const handleLogout = async () => {
        await logout();
        setPage('home');
    };

    const handleMobileLogoutClick = async () => {
        await handleLogout();
        setIsMobileMenuOpen(false);
    };

    const handleLocationClick = () => {
        openLocationSelection();
        setIsMobileMenuOpen(false);
    }

    return (
        <>
            <header className="bg-white/80 dark:bg-brand-gray/80 backdrop-blur-sm sticky top-0 z-40 shadow-lg">
                <div className="container mx-auto px-4">
                    <div className="flex justify-between items-center py-4 gap-4">
                        {/* Left Section: Logo & Nav */}
                        <div className="flex items-center space-x-8">
                            <div className="cursor-pointer" onClick={() => setPage('home')} aria-label="Tickit Home">
                                <Logo />
                            </div>
                            <nav className="hidden md:flex space-x-6">
                                {navItems.map(item => (
                                    <button
                                        key={item.id}
                                        onClick={() => setPage(item.id)}
                                        className={`text-lg font-medium transition ${page === item.id ? 'text-brand-red' : 'text-gray-600 dark:text-gray-300 hover:text-brand-dark dark:hover:text-white'}`}
                                    >
                                        {item.label}
                                    </button>
                                ))}
                            </nav>
                        </div>

                        {/* Center Section: Search Bar (Desktop) */}
                        <div className="hidden md:flex flex-grow justify-center px-4">
                           <GlobalSearch onResultClick={() => {}} />
                        </div>

                        {/* Right Section: Controls */}
                        <div className="flex items-center space-x-2 md:space-x-4 flex-shrink-0">
                             <button 
                                onClick={openLocationSelection}
                                className="hidden md:flex items-center pl-4 pr-3 py-2 rounded-full text-gray-700 dark:text-gray-200 bg-gray-100 dark:bg-brand-dark hover:bg-gray-200 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-700 transition-colors duration-300"
                                aria-label={`Change city, current city is ${city}`}
                            >
                                <LocationIcon className="w-5 h-5 text-brand-red flex-shrink-0"/>
                                <span className="font-semibold text-sm truncate ml-2 mr-1">{city}</span>
                                <ChevronDownIcon className="w-6 h-6 text-gray-500 dark:text-gray-400 flex-shrink-0"/>
                            </button>
                            <button
                                onClick={toggleTheme}
                                className="p-2 rounded-full text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                                aria-label="Toggle theme"
                            >
                                {theme === 'light' ? (
                                    <MoonIcon className="w-6 h-6" />
                                ) : (
                                    <SunIcon className="w-6 h-6" />
                                )}
                            </button>
                            <div className="hidden md:flex items-center space-x-4">
                                {isAuthenticated && user ? (
                                    <>
                                        <span className="hidden sm:inline">Welcome, {user.name.split(' ')[0]}!</span>
                                        <Button variant="secondary" onClick={() => setPage('profile')} className="text-sm py-1 px-3">Profile</Button>
                                        <Button onClick={handleLogout} className="text-sm py-1 px-3">Logout</Button>
                                    </>
                                ) : (
                                    <Button onClick={openAuthModal}>Login / Sign Up</Button>
                                )}
                            </div>
                             {/* Hamburger Menu Button */}
                            <div className="md:hidden">
                                <button
                                    onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                                    className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                                    aria-label="Open navigation menu"
                                >
                                    <MenuIcon className="w-6 h-6" />
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* Mobile Menu */}
            <div
                className={`fixed inset-0 z-50 transform ${isMobileMenuOpen ? 'translate-x-0' : 'translate-x-full'} transition-transform duration-300 ease-in-out md:hidden`}
            >
                <div className="absolute inset-0 bg-black/30" onClick={() => setIsMobileMenuOpen(false)}></div>
                <div className="relative w-80 max-w-[calc(100%-3rem)] h-full bg-white dark:bg-brand-dark ml-auto flex flex-col shadow-2xl">
                    <div className="flex justify-between items-center p-4 border-b border-gray-200 dark:border-gray-700">
                         <h2 className="text-2xl font-bold text-brand-red">Menu</h2>
                         <button
                            onClick={() => setIsMobileMenuOpen(false)}
                            className="p-2 rounded-md text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 transition"
                            aria-label="Close navigation menu"
                        >
                            <XIcon className="w-6 h-6" />
                        </button>
                    </div>
                    
                    <div className="p-4 border-b border-gray-200 dark:border-gray-700">
                        <GlobalSearch onResultClick={() => setIsMobileMenuOpen(false)} isMobile={true} />
                    </div>

                    <nav className="flex-grow p-4">
                        <button
                            onClick={handleLocationClick}
                            className="w-full flex items-center justify-center p-3 rounded-lg text-lg font-medium transition mb-2 bg-gray-100 dark:bg-brand-gray"
                        >
                            <LocationIcon className="w-5 h-5 mr-2 flex-shrink-0" />
                            <span className="truncate mr-2">{city}</span>
                            <ChevronDownIcon className="w-6 h-6 text-gray-500 dark:text-gray-400 flex-shrink-0" />
                        </button>
                        <ul className="space-y-2">
                            {navItems.map(item => (
                                <li key={item.id}>
                                    <button
                                        onClick={() => handleMobileLinkClick(item.id)}
                                        className={`w-full text-left p-3 rounded-lg text-lg font-medium transition flex items-center ${page === item.id ? 'bg-brand-red text-white' : 'hover:bg-gray-100 dark:hover:bg-brand-gray'}`}
                                    >
                                        <span className="mr-4">{item.icon}</span>
                                        <span>{item.label}</span>
                                    </button>
                                </li>
                            ))}
                        </ul>
                    </nav>

                    <div className="p-4 border-t border-gray-200 dark:border-gray-700">
                         {isAuthenticated && user ? (
                            <div className="space-y-3">
                                <p>Welcome, {user.name}!</p>
                                <Button variant="secondary" onClick={() => handleMobileLinkClick('profile')} className="w-full">Profile</Button>
                                <Button onClick={handleMobileLogoutClick} className="w-full">Logout</Button>
                            </div>
                        ) : (
                            <Button onClick={handleAuthClick} className="w-full">Login / Sign Up</Button>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
};

export default Header;