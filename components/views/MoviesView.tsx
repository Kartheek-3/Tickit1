import React, { useState, useEffect, useMemo } from 'react';
import { useData } from '../../context/DataContext';
import { useNavigation } from '../../context/NavigationContext';
import { useAuth } from '../../context/AuthContext';
import { useLocation } from '../../context/LocationContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { BookmarkIcon } from '../../constants';

const MoviesView: React.FC = () => {
    const { movies, toggleWatchlist, theatres } = useData();
    const { setPage } = useNavigation();
    const { user, isAuthenticated, openAuthModal } = useAuth();
    const { city } = useLocation();
    
    const [activeView, setActiveView] = useState<'nowShowing' | 'upcoming'>('nowShowing');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedGenre, setSelectedGenre] = useState('All');
    const [sortOrder, setSortOrder] = useState('default');
    
    // Pagination state
    const [currentPage, setCurrentPage] = useState(1);
    const MOVIES_PER_PAGE = 10;

    const genres = ['All', ...Array.from(new Set(movies.map(m => m.genre)))];

    const theatresInCity = useMemo(() => {
        return new Set(theatres.filter(t => t.city === city).map(t => t.name));
    }, [theatres, city]);

    const { upcomingMovies, nowShowingMovies } = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);

        const upcoming = movies
            .filter(movie => {
                const [year, month, day] = movie.releaseDate.split('-').map(Number);
                const releaseDate = new Date(year, month - 1, day);
                
                // Must have a future release date to be upcoming
                if (releaseDate <= today) {
                    return false;
                }

                // If showtimes are available, filter by city. This ensures relevance.
                if (movie.showtimes && movie.showtimes.length > 0) {
                    return movie.showtimes.some(show => theatresInCity.has(show.theatreName));
                }

                // If NO showtimes exist anywhere, show it as a general upcoming movie.
                // This solves the problem of announced movies not being visible.
                return true;
            })
            .sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());

        const now = new Date();
        const showing = movies.filter(movie => {
            const [year, month, day] = movie.releaseDate.split('-').map(Number);
            const releaseDate = new Date(year, month - 1, day);
            const hasShowsInCity = movie.showtimes.some(show => {
                const showDateTime = new Date(`${show.date}T${show.time}`);
                return showDateTime >= now && theatresInCity.has(show.theatreName);
            });
            return releaseDate <= today && hasShowsInCity;
        });

        return { upcomingMovies: upcoming, nowShowingMovies: showing };
    }, [movies, theatresInCity]);
    
    const handleViewChange = (view: 'nowShowing' | 'upcoming') => {
        setActiveView(view);
        // Set appropriate default sort order for each view
        if (view === 'upcoming') {
            setSortOrder('oldest'); // Chronological for upcoming
        } else {
            setSortOrder('default'); // Default for now showing
        }
    };

    const sourceMovies = activeView === 'nowShowing' ? nowShowingMovies : upcomingMovies;

    const displayMovies = sourceMovies
        .filter(movie => {
            const matchesSearch = movie.title.toLowerCase().includes(searchTerm.toLowerCase());
            const matchesGenre = selectedGenre === 'All' || movie.genre === selectedGenre;
            return matchesSearch && matchesGenre;
        })
        .sort((a, b) => {
            switch (sortOrder) {
                case 'newest':
                    return new Date(b.releaseDate).getTime() - new Date(a.releaseDate).getTime();
                case 'oldest':
                    return new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime();
                case 'rating_high':
                    return b.rating - a.rating;
                case 'rating_low':
                    return a.rating - b.rating;
                case 'duration_short':
                    return a.duration - b.duration;
                case 'duration_long':
                    return b.duration - a.duration;
                default:
                    return 0;
            }
        });

    // Reset to first page when filters change
    useEffect(() => {
        setCurrentPage(1);
    }, [searchTerm, selectedGenre, sortOrder, city, activeView]);

    // Pagination logic
    const totalPages = Math.ceil(displayMovies.length / MOVIES_PER_PAGE);
    const paginatedMovies = displayMovies.slice(
        (currentPage - 1) * MOVIES_PER_PAGE,
        currentPage * MOVIES_PER_PAGE
    );
    
    const handlePageChange = (page: number) => {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page);
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };
    
    const PaginationControls = () => {
        if (totalPages <= 1) return null;

        return (
            <div className="flex justify-center items-center gap-2 mt-12" role="navigation" aria-label="Pagination">
                <Button
                    variant="secondary"
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                    aria-label="Go to previous page"
                    className="px-4 py-2"
                >
                    &larr; Previous
                </Button>
                
                <span className="text-gray-700 dark:text-gray-300 font-semibold px-4">
                    Page {currentPage} of {totalPages}
                </span>

                <Button
                    variant="secondary"
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    aria-label="Go to next page"
                    className="px-4 py-2"
                >
                    Next &rarr;
                </Button>
            </div>
        );
    };

    return (
        <div>
            <h1 className="text-4xl font-bold mb-8">Movies in {city}</h1>

            <div className="flex mb-8 border-b border-gray-300 dark:border-gray-700">
                <button onClick={() => handleViewChange('nowShowing')} className={`py-2 px-6 font-semibold transition-colors duration-200 ${activeView === 'nowShowing' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Now Showing</button>
                <button onClick={() => handleViewChange('upcoming')} className={`py-2 px-6 font-semibold transition-colors duration-200 ${activeView === 'upcoming' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Upcoming</button>
            </div>

            {/* Filters Section */}
            <div className="space-y-6 mb-8 p-4 bg-gray-100 dark:bg-brand-gray rounded-lg">
                <h2 className="text-3xl font-bold">{activeView === 'nowShowing' ? 'Now Showing' : 'Upcoming Movies'}</h2>
                {/* Search and Sort controls */}
                <div className="flex flex-col sm:flex-row gap-4">
                    <input
                        type="text"
                        placeholder="Search for a movie..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                        className="flex-grow bg-white dark:bg-brand-dark p-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red"
                        aria-label="Search for a movie"
                    />
                    <select
                        value={sortOrder}
                        onChange={(e) => setSortOrder(e.target.value)}
                        className="bg-white dark:bg-brand-dark p-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red"
                        aria-label="Sort movies"
                    >
                        <option value="default">Default Order</option>
                        <option value="newest">Newest First</option>
                        <option value="oldest">Oldest First</option>
                        <option value="rating_high">Rating (High to Low)</option>
                        <option value="rating_low">Rating (Low to High)</option>
                        <option value="duration_short">Duration (Shortest)</option>
                        <option value="duration_long">Duration (Longest)</option>
                    </select>
                </div>
                
                {/* Genre Filter Buttons */}
                <div>
                    <h3 className="text-sm font-semibold mb-3 text-gray-600 dark:text-gray-400 uppercase tracking-wider">Filter by Genre</h3>
                    <div className="flex flex-wrap gap-2">
                        {genres.map(genre => (
                            <button
                                key={genre}
                                onClick={() => setSelectedGenre(genre)}
                                className={`px-4 py-2 text-sm font-semibold rounded-full transition duration-200 ease-in-out transform hover:scale-105 active:scale-100
                                    ${selectedGenre === genre 
                                        ? 'bg-brand-red text-white shadow-md' 
                                        : 'bg-white dark:bg-brand-dark text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700'
                                    }`
                                }
                            >
                                {genre}
                            </button>
                        ))}
                    </div>
                </div>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                {paginatedMovies.map(movie => {
                    const isMovieWatchlisted = user ? user.watchlist.some(item => item.id === movie.id) : false;
                    
                    const badge = activeView === 'nowShowing' ? (
                        <div className="bg-brand-red/80 text-white text-xs font-bold uppercase px-3 py-1 rounded-full shadow-lg backdrop-blur-sm">
                            Now Showing
                        </div>
                    ) : (
                        <div className="bg-blue-500/80 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg backdrop-blur-sm">
                            Releasing {new Date(movie.releaseDate + 'T00:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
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
            
            {(nowShowingMovies.length === 0 && upcomingMovies.length === 0) && (
                 <p className="text-center text-gray-500 dark:text-gray-400 mt-8 py-10 bg-gray-100 dark:bg-brand-dark rounded-lg">No movies are currently scheduled for {city}. Please check another location.</p>
            )}

            {displayMovies.length === 0 && sourceMovies.length > 0 && (
                <p className="text-center text-gray-500 dark:text-gray-400 mt-8">No movies found matching your criteria.</p>
            )}

            <PaginationControls />
        </div>
    );
};

export default MoviesView;