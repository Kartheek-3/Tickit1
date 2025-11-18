import React, { useState, useRef, useEffect, useMemo } from 'react';
import { Movie, Review, Theatre, MovieShowtime } from '../../types';
import Button from '../ui/Button';
import ReviewList from '../reviews/ReviewList';
import ReviewForm from '../reviews/ReviewForm';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { useLocation } from '../../context/LocationContext';
import { HeartIcon, BookmarkIcon } from '../../constants';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import MovieBookingPage from '../booking/MovieBookingPage';

interface MovieDetailPageProps {
    movie: Movie;
    onBack: () => void;
}

const PlayIcon = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16" viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
    </svg>
);

/**
 * Checks if a URL is a YouTube "watch" or "youtu.be" link and returns the appropriate "embed" URL.
 * Includes origin parameter to help prevent playback restriction errors.
 * @param url The video URL.
 * @returns A YouTube embed URL or null.
 */
const getYouTubeEmbedUrl = (url: string): string | null => {
    let videoId: string | null = null;
    try {
        const urlObj = new URL(url);
        if (urlObj.hostname.includes('youtube.com') && urlObj.pathname === '/watch') {
            videoId = urlObj.searchParams.get('v');
        } else if (urlObj.hostname.includes('youtu.be')) {
            videoId = urlObj.pathname.slice(1);
        }
    } catch (error) {
        // Not a valid URL, fall through
    }

    if (videoId) {
        // Adding origin parameter can help with playback restrictions (e.g., Error 153).
        const origin = window.location.origin;
        return `https://www.youtube.com/embed/${videoId}?autoplay=1&origin=${encodeURIComponent(origin)}`;
    }
    
    return null;
};

const MovieDetailPage: React.FC<MovieDetailPageProps> = ({ movie, onBack }) => {
    const { user, isAuthenticated, openAuthModal } = useAuth();
    const { toggleFavorite, toggleWatchlist, theatres, bookings } = useData();
    const { city } = useLocation();
    const [activeTab, setActiveTab] = useState<'details' | 'reviews'>('details');
    const [reviews, setReviews] = useState<Review[]>(movie.reviews || []);
    
    const isMovieFavorite = user ? user.favorites.some(fav => fav.id === movie.id && fav.type === 'movie') : false;
    const isMovieWatchlisted = user ? user.watchlist.some(item => item.id === movie.id) : false;

    const [trailerUrlToPlay, setTrailerUrlToPlay] = useState<string | null>(null);
    const [isLanguageModalOpen, setIsLanguageModalOpen] = useState(false);
    const [bookingDetails, setBookingDetails] = useState<{ theatre: string; time: string; date: string; language: string; screenName: string } | null>(null);
    const showtimesRef = useRef<HTMLDivElement>(null);
    
    // Showtime selection states
    const [selectedLanguage, setSelectedLanguage] = useState('All');
    const [selectedFormat, setSelectedFormat] = useState('All');
    
    const dates = useMemo(() => {
        const d: Date[] = [];
        for (let i = 0; i < 10; i++) { // Show next 10 days
            const date = new Date();
            date.setDate(date.getDate() + i);
            d.push(date);
        }
        return d;
    }, []);
    
    const availableShowDates = useMemo(() => {
        const now = new Date();
        const datesSet = new Set<string>();
        const theatresInCitySet = new Set(theatres.filter(t => t.city === city).map(t => t.name));

        (movie.showtimes || []).forEach(show => {
            const showDateTime = new Date(`${show.date}T${show.time}`);
            if (theatresInCitySet.has(show.theatreName) && showDateTime >= now) {
                datesSet.add(show.date);
            }
        });
        return datesSet;
    }, [movie.showtimes, theatres, city]);

    const [selectedDate, setSelectedDate] = useState<string>(() => {
        const firstAvailableDate = dates.find(d => 
            availableShowDates.has(d.toISOString().split('T')[0])
        );
        return firstAvailableDate ? firstAvailableDate.toISOString().split('T')[0] : '';
    });

    const availableFormats = useMemo(() => {
        const formats = new Set<string>();
        (movie.showtimes || []).forEach(show => {
            const theatre = theatres.find(t => t.name === show.theatreName && t.city === city);
            const screen = (theatre?.screens || []).find(s => s.name === show.screenName);
            if (screen) {
                formats.add(screen.screenType);
            }
        });
        return ['All', ...Array.from(formats)];
    }, [movie.showtimes, theatres, city]);

    const showtimesForSelectedDate = useMemo(() => {
        if (!selectedDate) return [];

        const now = new Date();
        const isToday = new Date().toISOString().split('T')[0] === selectedDate;
        
        const theatresInCityMap = new Map(theatres.filter(t => t.city === city).map(t => [t.name, t]));
        
        const showsOnDate = movie.showtimes.filter(show => {
            if (show.date !== selectedDate) return false;
            if (!theatresInCityMap.has(show.theatreName)) return false;
            
            const theatre = theatresInCityMap.get(show.theatreName);
            const screen = theatre?.screens.find(s => s.name === show.screenName);
            if (selectedFormat !== 'All' && screen?.screenType !== selectedFormat) {
                return false;
            }
            if (selectedLanguage !== 'All' && show.language !== selectedLanguage) {
                return false;
            }

            if (isToday) {
                 const showDateTime = new Date(`${show.date}T${show.time}`);
                 return showDateTime >= now;
            }
            
            return true;
        });
        
        // Explicitly type the accumulator and the show object in the `shows` array
        type ShowWithOccupancy = MovieShowtime & { occupancy: number };
        type GroupedShowtimes = { [key: string]: { theatre: Theatre; shows: ShowWithOccupancy[] } };

        // Fix: Correctly type the `reduce` operation by casting the initial value.
        // This resolves inference issues that caused downstream errors.
        const groupedByTheatre = showsOnDate.reduce((acc: GroupedShowtimes, show) => {
            const theatre = theatresInCityMap.get(show.theatreName)!;
            const screen = theatre?.screens.find(s => s.name === show.screenName);
            
            // If screen details are not found, we cannot calculate occupancy, so we skip it.
            if (!screen) return acc;
            
            // Calculate booked seats for this specific showtime
            const bookedSeatsCount = bookings.filter(b => 
                b.movieId === movie.id &&
                b.theatre === show.theatreName &&
                b.date === show.date &&
                b.time === show.time
            ).flatMap(b => b.seats || []).length;

            const occupancy = screen.seats > 0 ? (bookedSeatsCount / screen.seats) * 100 : 0;
            
            if (!acc[theatre.name]) {
                acc[theatre.name] = { theatre, shows: [] };
            }
            acc[theatre.name].shows.push({ ...show, occupancy });
            return acc;
        }, {} as GroupedShowtimes);
        
        // Fix: Explicitly type `group` to resolve an inference issue where its type was 'unknown'.
        Object.values(groupedByTheatre).forEach((group: { theatre: Theatre, shows: ShowWithOccupancy[] }) => {
            group.shows.sort((a, b) => a.time.localeCompare(b.time));
        });

        return Object.values(groupedByTheatre);
    }, [selectedDate, movie.id, movie.showtimes, theatres, city, selectedLanguage, selectedFormat, bookings]);


    const TrailerPlayer = useMemo(() => {
        if (!trailerUrlToPlay) return null;
    
        const youtubeEmbedUrl = getYouTubeEmbedUrl(trailerUrlToPlay);
        if (youtubeEmbedUrl) {
            return (
                <iframe
                    className="absolute inset-0 w-full h-full"
                    src={youtubeEmbedUrl}
                    title="YouTube video player"
                    frameBorder="0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                ></iframe>
            );
        }
    
        if (trailerUrlToPlay.toLowerCase().endsWith('.mp4')) {
            const videoHtml = `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>Video Player</title>
                    <style>
                        body, html { margin: 0; padding: 0; width: 100%; height: 100%; overflow: hidden; background-color: #000; display: flex; align-items: center; justify-content: center; }
                        video { width: 100%; height: 100%; object-fit: contain; }
                    </style>
                </head>
                <body>
                    <video src="${trailerUrlToPlay}" controls autoplay playsinline>
                        Your browser does not support the video tag.
                    </video>
                </body>
                </html>
            `;
            return (
                <iframe
                    className="absolute inset-0 w-full h-full"
                    src={`data:text/html;charset=utf-8,${encodeURIComponent(videoHtml)}`}
                    title={`${movie.title} Trailer`}
                    frameBorder="0"
                    allow="autoplay; fullscreen"
                    allowFullScreen
                ></iframe>
            );
        }
    
        return (
            <div className="absolute inset-0 flex items-center justify-center text-center p-4">
                <p className="text-red-500">Could not load trailer. The URL might be invalid or unsupported.</p>
            </div>
        );
    }, [trailerUrlToPlay, movie.title]);


    const handleShowtimeSelect = (theatreName: string, time: string, language: string, screenName: string, date: string) => {
        if (!isAuthenticated) {
            openAuthModal();
            return;
        }
        setBookingDetails({ theatre: theatreName, time, date, language, screenName });
    };

    const handleScrollToShowtimes = () => {
        setActiveTab('details');
        setTimeout(() => {
            showtimesRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }, 100);
    };
    
    const handleReviewSubmit = (newReview: Omit<Review, 'id' | 'author'>) => {
        if (!user) return;
        const reviewToAdd: Review = {
            id: Date.now().toString(),
            author: user.name,
            ...newReview
        };
        setReviews([reviewToAdd, ...reviews]);
    };
    
    const handleAuthAction = (action: () => void) => {
        if (!isAuthenticated) {
            openAuthModal();
            return;
        }
        action();
    };

    if (bookingDetails) {
        return <MovieBookingPage movie={movie} bookingDetails={bookingDetails} onBack={() => setBookingDetails(null)} />;
    }

    return (
        <div>
            <button onClick={onBack} className="text-brand-red mb-6 inline-block">&larr; Back to All Movies</button>
            
            {/* Top Section */}
            <div className="md:flex gap-8 bg-gray-100 dark:bg-brand-gray p-8 rounded-lg">
                <div className="md:w-1/4 flex-shrink-0 relative group">
                    <img src={movie.imageUrl} alt={movie.title} className="rounded-lg shadow-lg w-full" />
                     {(movie.trailers && movie.trailers.length > 0) && (
                        <div 
                            className="absolute inset-0 bg-black/50 flex justify-center items-center opacity-0 group-hover:opacity-100 transition-opacity duration-300 cursor-pointer rounded-lg"
                            onClick={() => setIsLanguageModalOpen(true)}
                            onKeyDown={(e) => {
                                if ((e.key === 'Enter' || e.key === ' ')) {
                                    e.preventDefault();
                                    setIsLanguageModalOpen(true);
                                }
                            }}
                            role="button"
                            tabIndex={0}
                            aria-label="Play Trailer"
                        >
                            <PlayIcon />
                        </div>
                    )}
                </div>
                <div className="md:w-3/4 mt-6 md:mt-0">
                    <h1 className="text-5xl font-bold">{movie.title}</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-lg mt-2">{movie.genre}</p>
                    <div className="flex items-center gap-2 mt-4 text-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        {typeof movie.rating === 'number' && <span className="font-bold">{movie.rating.toFixed(1)}</span>}
                    </div>
                     <div className="flex items-center flex-wrap gap-4 mt-6">
                         <Button onClick={handleScrollToShowtimes} className="flex items-center gap-2 w-full sm:w-auto">
                            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                <path d="M2 6a2 2 0 012-2h12a2 2 0 012 2v2a2 2 0 100 4v2a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" />
                            </svg>
                            <span>Book Tickets</span>
                        </Button>
                        {movie.trailers && movie.trailers.length > 0 && (
                             <Button variant="secondary" onClick={() => setIsLanguageModalOpen(true)} className="flex items-center gap-2 w-full sm:w-auto">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                                   <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z" clipRule="evenodd" />
                                 </svg>
                                 <span>Watch Trailer</span>
                             </Button>
                        )}
                         <button
                            onClick={() => handleAuthAction(() => toggleFavorite(movie.id, 'movie'))}
                            className={`p-3 rounded-full transition ${isMovieFavorite ? 'text-brand-red bg-red-500/20' : 'text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-brand-dark hover:bg-gray-300 dark:hover:bg-gray-700'}`}
                            aria-label={isMovieFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        >
                            <HeartIcon isFavorite={isMovieFavorite} />
                        </button>
                        <button
                            onClick={() => handleAuthAction(() => toggleWatchlist(movie.id))}
                            className={`p-3 rounded-full transition ${isMovieWatchlisted ? 'text-brand-red bg-red-500/20' : 'text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-brand-dark hover:bg-gray-300 dark:hover:bg-gray-700'}`}
                            aria-label={isMovieWatchlisted ? 'Remove from watchlist' : 'Add to watchlist'}
                        >
                            <BookmarkIcon isWatchlisted={isMovieWatchlisted} />
                        </button>
                    </div>
                </div>
            </div>

            {movie.cast && movie.cast.length > 0 && (
                <div className="mt-8">
                    <h2 className="text-3xl font-bold mb-4">Cast</h2>
                    <div className="flex overflow-x-auto gap-6 pb-4 -mx-4 px-4">
                        {movie.cast.map((actor, index) => (
                            <div key={index} className="flex-shrink-0 text-center w-28">
                                <img src={actor.imageUrl} alt={actor.name} className="w-24 h-24 rounded-full object-cover mx-auto shadow-lg" />
                                <p className="mt-2 font-semibold text-sm">{actor.name}</p>
                            </div>
                        ))}
                    </div>
                </div>
            )}
            
            <div className="mt-8">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button onClick={() => setActiveTab('details')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg transition-colors duration-200 ${activeTab === 'details' ? 'border-b-2 border-brand-red text-brand-red' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-gray-200'}`}>
                            Showtimes & Details
                        </button>
                        <button onClick={() => setActiveTab('reviews')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg transition-colors duration-200 ${activeTab === 'reviews' ? 'border-b-2 border-brand-red text-brand-red' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-gray-200'}`}>
                            Reviews ({reviews.length})
                        </button>
                    </nav>
                </div>
            </div>

            {activeTab === 'details' && (
                 <div className="py-8" ref={showtimesRef}>
                    <div className="bg-white dark:bg-brand-gray shadow-md rounded-lg">
                        <div className="flex space-x-1 p-2 overflow-x-auto">
                            {dates.map(date => {
                                const dateString = date.toISOString().split('T')[0];
                                const isAvailable = availableShowDates.has(dateString);
                                const isSelected = selectedDate === dateString;

                                return (
                                    <button
                                        key={dateString}
                                        disabled={!isAvailable}
                                        onClick={() => setSelectedDate(dateString)}
                                        className={`flex-shrink-0 flex flex-col items-center justify-center w-16 h-20 rounded-lg p-2 transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-brand-red focus:ring-offset-2 dark:focus:ring-offset-brand-gray
                                            ${isSelected ? 'bg-brand-red text-white' : ''}
                                            ${!isSelected && isAvailable ? 'bg-gray-100 dark:bg-brand-dark text-brand-dark dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700' : ''}
                                            ${!isAvailable ? 'bg-gray-50 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed opacity-60' : ''}
                                        `}
                                    >
                                        <span className="text-xs font-bold">{date.toLocaleDateString('en-GB', { weekday: 'short' }).toUpperCase()}</span>
                                        <span className="text-2xl font-bold">{date.getDate()}</span>
                                        <span className="text-xs font-bold">{date.toLocaleDateString('en-GB', { month: 'short' }).toUpperCase()}</span>
                                    </button>
                                );
                            })}
                        </div>
                        <div className="flex border-y border-gray-200 dark:border-gray-700 p-3 items-center gap-4 text-sm overflow-x-auto">
                           <select value={selectedLanguage} onChange={e => setSelectedLanguage(e.target.value)} className="bg-transparent dark:bg-brand-gray p-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold">
                                <option value="All">All Languages</option>
                                {(movie.languages || []).map(lang => <option key={lang} value={lang}>{lang}</option>)}
                            </select>
                            <div className="h-6 w-px bg-gray-300 dark:bg-gray-600"></div>
                            <select value={selectedFormat} onChange={e => setSelectedFormat(e.target.value)} className="bg-transparent dark:bg-brand-gray p-2 rounded-lg focus:outline-none focus:ring-1 focus:ring-brand-red font-semibold">
                                {availableFormats.map(format => <option key={format} value={format}>{format === 'All' ? 'Special Formats' : format}</option>)}
                            </select>
                        </div>
                    </div>

                    <div className="flex flex-wrap justify-between items-center text-xs text-gray-500 dark:text-gray-400 px-2 py-4">
                        <p className="mb-2 sm:mb-0"><span className="font-bold text-red-500">LAN</span> indicates subtitle language, if subtitles are available.</p>
                        <div className="flex items-center gap-4">
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-green-500 rounded-full"></span> AVAILABLE</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-yellow-500 rounded-full"></span> FAST FILLING</span>
                            <span className="flex items-center gap-1"><span className="w-2.5 h-2.5 bg-gray-400 rounded-full"></span> SOLD OUT</span>
                        </div>
                    </div>

                    <div>
                        {showtimesForSelectedDate.length > 0 ? (
                             showtimesForSelectedDate.map(({ theatre, shows }) => (
                                <div key={theatre.id} className="border-t border-gray-200 dark:border-gray-700 py-6">
                                    <h3 className="text-xl font-bold">{theatre.name}</h3>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{theatre.location}</p>
                                    <div className="flex flex-wrap gap-3 mt-4">
                                        {shows.map(show => {
                                            const screen = (theatre.screens || []).find(s => s.name === show.screenName);
                                            const isSoldOut = show.occupancy >= 100;
                                            const isFastFilling = !isSoldOut && show.occupancy >= 75;

                                            const buttonClasses = isSoldOut
                                                ? "border-2 border-gray-400 text-gray-400 dark:text-gray-500 font-semibold py-2 px-4 rounded-lg cursor-not-allowed text-center"
                                                : isFastFilling
                                                ? "border-2 border-yellow-500 text-yellow-600 dark:text-yellow-400 font-semibold py-2 px-4 rounded-lg hover:bg-yellow-500 hover:text-white transition text-center"
                                                : "border-2 border-green-500 text-green-600 dark:text-green-400 font-semibold py-2 px-4 rounded-lg hover:bg-green-500 hover:text-white transition text-center";

                                            return (
                                                <button
                                                    key={`${show.time}-${show.language}`}
                                                    onClick={() => !isSoldOut && handleShowtimeSelect(theatre.name, show.time, show.language, show.screenName, show.date)}
                                                    className={buttonClasses}
                                                    disabled={isSoldOut}
                                                    aria-label={isSoldOut ? `Show at ${show.time} is sold out` : `Book show at ${show.time}`}
                                                >
                                                    <div>{show.time}</div>
                                                    <div className="text-xs">{isSoldOut ? 'SOLD OUT' : (screen?.screenType || '2D')}</div>
                                                </button>
                                            );
                                        })}
                                    </div>
                                </div>
                            ))
                        ) : (
                             <div className="text-center py-10 text-gray-500 dark:text-gray-400">
                                <p>No shows available for the selected date and filters.</p>
                            </div>
                        )}
                    </div>
                </div>
            )}

            {activeTab === 'reviews' && (
                <div className="py-8">
                    <ReviewList reviews={reviews} />
                    <ReviewForm onSubmit={handleReviewSubmit} />
                </div>
            )}
            
            <Modal isOpen={isLanguageModalOpen} onClose={() => setIsLanguageModalOpen(false)} title="Select Trailer Language" size="sm">
                <div className="flex flex-col space-y-3 pt-4">
                    {(movie.trailers || []).map((trailer, index) => (
                        <Button
                            key={index}
                            variant="secondary"
                            onClick={() => {
                                setTrailerUrlToPlay(trailer.url);
                                setIsLanguageModalOpen(false);
                            }}
                            className="w-full text-center"
                        >
                            {trailer.language}
                        </Button>
                    ))}
                </div>
            </Modal>

            <Modal isOpen={!!trailerUrlToPlay} onClose={() => setTrailerUrlToPlay(null)} title={`${movie.title} - Trailer`} size="2xl">
                <div className="relative aspect-video bg-black">
                    {trailerUrlToPlay ? TrailerPlayer : <Spinner />}
                </div>
            </Modal>
        </div>
    );
};

export default MovieDetailPage;
