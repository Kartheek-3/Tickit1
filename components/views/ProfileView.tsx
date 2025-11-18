import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useNavigation } from '../../context/NavigationContext';
import { useData } from '../../context/DataContext';
import { useLocation } from '../../context/LocationContext';
import { useNotifications } from '../../context/NotificationContext';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import { CalendarIcon, BookmarkIcon } from '../../constants';
// Fix: Add missing import for GoogleGenAI.
import { GoogleGenAI } from "@google/genai";
import { UserRole, Movie, Booking } from '../../types';


const BellIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5" fill="none" viewBox="0 0 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 00-5-5.917V5a1 1 0 00-2 0v.083A6 6 0 006 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
    </svg>
);

const BellCheckIcon: React.FC = () => (
     <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-green-500" viewBox="0 0 20 20" fill="currentColor">
        <path d="M10 2a6 6 0 00-6 6v3.586l-.707.707A1 1 0 004 14h12a1 1 0 00.707-1.707L16 12.586V8a6 6 0 00-6-6zM10 18a3 3 0 01-3-3h6a3 3 0 01-3 3z" />
        <path fillRule="evenodd" d="M13.293 15.293a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L11.586 16H8a1 1 0 110-2h3.586l-1.293-1.293a1 1 0 111.414-1.414l4 4z" clipRule="evenodd" />
    </svg>
);

const NotificationStatusCard: React.FC = () => {
    const { permissionStatus, fcmToken, lastMessage, error, requestPermissionAndToken } = useNotifications();
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = () => {
        if (fcmToken) {
            navigator.clipboard.writeText(fcmToken).then(() => {
                setIsCopied(true);
                setTimeout(() => setIsCopied(false), 2000);
            });
        }
    };
    
    // Status color helper
    const getStatusInfo = () => {
        switch (permissionStatus) {
            case 'granted': return { text: 'Granted', color: 'text-green-500' };
            case 'denied': return { text: 'Denied', color: 'text-red-500' };
            case 'default': return { text: 'Not Requested', color: 'text-yellow-500' };
            default: return { text: 'Loading...', color: 'text-gray-500' };
        }
    };
    const statusInfo = getStatusInfo();

    return (
        <div className="bg-white dark:bg-brand-dark p-6 rounded-lg border border-gray-200 dark:border-gray-700 space-y-4">
            <h3 className="text-xl font-semibold">Push Notification Setup</h3>
            
            <div className="flex justify-between items-center">
                <span className="font-semibold">Permission Status:</span>
                <span className={`font-bold ${statusInfo.color}`}>{statusInfo.text}</span>
            </div>

            {permissionStatus === 'default' && (
                <Button onClick={requestPermissionAndToken} className="w-full">
                    Request Notification Permission
                </Button>
            )}

            {fcmToken && (
                <div>
                    <label className="block text-sm font-bold mb-1">Your FCM Token:</label>
                    <div className="flex gap-2">
                        <input 
                            type="text" 
                            readOnly 
                            value={fcmToken} 
                            className="w-full bg-gray-100 dark:bg-brand-gray p-2 rounded-lg text-xs font-mono"
                        />
                        <Button variant="secondary" onClick={handleCopy} className="text-sm py-1 px-3">
                            {isCopied ? 'Copied!' : 'Copy'}
                        </Button>
                    </div>
                    <p className="text-xs text-gray-500 mt-1">Use this token to send a test message from the Firebase Console.</p>
                </div>
            )}
            
            {error && (
                <div className="bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-400 p-4 rounded-lg text-sm">
                    <strong className="font-bold">Error:</strong> {error}
                </div>
            )}
            
            {lastMessage && (
                <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                     <h4 className="font-semibold mb-2">Last Message Received (Foreground):</h4>
                     <div className="bg-gray-100 dark:bg-brand-gray p-3 rounded-md text-xs font-mono whitespace-pre-wrap">
                        {JSON.stringify(lastMessage, null, 2)}
                     </div>
                </div>
            )}
        </div>
    );
};


type ProfileTab = 'bookings' | 'favorites' | 'watchlist' | 'preferences' | 'support' | 'manager' | 'notifications' | 'notificationSetup';

const ProfileView: React.FC = () => {
    const { user, logout, sendPasswordReset, openAuthModal, isAuthenticated } = useAuth();
    const { setPage } = useNavigation();
    const { city } = useLocation();
    const { movies, events, restaurants, bookings, managerRequests, addManagerRequest, toggleWatchlist, toggleFavorite, deleteBooking, notifications, theatres, updateUserNotificationPreferences, addNotification, markNotificationsAsRead } = useData();
    const [activeTab, setActiveTab] = useState<ProfileTab>('bookings');
    const [remindersSet, setRemindersSet] = useState<string[]>([]);
    const [loadingReminder, setLoadingReminder] = useState<string | null>(null);
    const [roleToRequest, setRoleToRequest] = useState<'event_manager' | 'restaurant_manager' | ''>('');
    const [isSubmittingRequest, setIsSubmittingRequest] = useState(false);
    const [requestMessage, setRequestMessage] = useState('');
    const [passwordResetMessage, setPasswordResetMessage] = useState('');
    const [bookingToCancel, setBookingToCancel] = useState<(typeof displayableBookings)[0] | null>(null);
    const [statusMessage, setStatusMessage] = useState('');

    const [preferences, setPreferences] = useState(user?.notificationPreferences || { bookings: false, updates: false });
    const [isSavingPrefs, setIsSavingPrefs] = useState(false);
    const [prefsMessage, setPrefsMessage] = useState('');

    const unreadCount = useMemo(() => {
        if (!user) return 0;
        return notifications.filter(n => n.userId === user.id && !n.isRead).length;
    }, [notifications, user]);

    useEffect(() => {
        setPreferences(user?.notificationPreferences || { bookings: false, updates: false });
    }, [user?.notificationPreferences]);

    useEffect(() => {
        if (activeTab === 'notifications' && user && unreadCount > 0) {
            markNotificationsAsRead(user.id);
        }
    }, [activeTab, user, unreadCount, markNotificationsAsRead]);

    const userManagerRequests = useMemo(() => {
        if (!user) return [];
        return managerRequests.filter(req => req.userId === user.id);
    }, [managerRequests, user]);

    const userNotifications = useMemo(() => {
        if (!user) return [];
        return notifications
            .filter(n => n.userId === user.id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
    }, [notifications, user]);

     const displayableBookings = useMemo(() => {
        if (!user) return [];
        // Sort bookings by date, newest first
        const userBookings = bookings
            .filter(b => b.userId === user.id)
            .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

        return userBookings.map(booking => {
            let itemDetails = {
                id: booking.id,
                type: '',
                title: '',
                date: booking.date,
                time: booking.time,
                details: '',
                imageUrl: 'https://picsum.photos/400/300?random=10' // default image
            };

            if (booking.movieId) {
                const movie = movies.find(m => m.id === booking.movieId);
                if (movie) {
                    itemDetails.type = 'movie';
                    itemDetails.title = movie.title;
                    itemDetails.imageUrl = movie.imageUrl;
                    itemDetails.details = `${booking.theatre}, ${booking.time}, Seats: ${booking.seats?.join(', ')}`;
                }
            } else if (booking.eventId) {
                const event = events.find(e => e.id === booking.eventId);
                if (event) {
                    itemDetails.type = 'event';
                    itemDetails.title = event.title;
                    itemDetails.imageUrl = event.imageUrl;
                    itemDetails.details = `${booking.theatre}, ${booking.seatCategory} - Seats: ${booking.seats?.map(s => s.split('-')[1]).join(', ')}`;
                }
            } else if (booking.restaurantId) { // Dining
                const restaurant = restaurants.find(r => r.id === booking.restaurantId);
                if (restaurant) {
                    itemDetails.type = 'dining';
                    itemDetails.title = restaurant.name;
                    itemDetails.imageUrl = restaurant.imageUrls[0];
                    const tableInfo = booking.tableIds && booking.tableIds.length > 0
                        ? `Tables: ${booking.tableIds.join(', ')}`
                        : 'A table';
                    itemDetails.details = `${tableInfo} for ${booking.quantity} people at ${booking.time}`;
                }
            }
            return itemDetails;
        }).filter(b => b.title); // Filter out any bookings where the related item wasn't found
    }, [bookings, movies, events, restaurants, user]);

    const theatresInCity = useMemo(() => {
        return new Set(theatres.filter(t => t.city === city).map(t => t.name));
    }, [theatres, city]);

    if (!user) {
        return <div className="text-center py-20">Please log in to view your profile.</div>;
    }
    
    const getMovieBadge = (movie: Movie) => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const releaseDate = new Date(movie.releaseDate + 'T00:00:00');

        if (releaseDate > today) {
            return (
                <div className="bg-blue-500/80 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg backdrop-blur-sm">
                    Releasing {releaseDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                </div>
            );
        }
        
        const now = new Date();
        const hasShowsInCity = movie.showtimes.some(show => {
            const showDateTime = new Date(`${show.date}T${show.time}`);
            return showDateTime >= now && theatresInCity.has(show.theatreName);
        });

        if (hasShowsInCity) {
            return (
                <div className="bg-brand-red/80 text-white text-xs font-bold uppercase px-3 py-1 rounded-full shadow-lg backdrop-blur-sm">
                    Now Showing
                </div>
            );
        }

        return null;
    };


    const handleLogout = async () => {
        await logout();
        setPage('home');
    };

    const handlePasswordReset = async () => {
        if (!user) return;
        try {
            await sendPasswordReset(user.email);
            setPasswordResetMessage(`A password reset link has been sent to ${user.email}.`);
        } catch (error: any) {
            setPasswordResetMessage(`Error: ${error.message}`);
        }
        setTimeout(() => setPasswordResetMessage(''), 5000);
    };

    const handleSetReminder = async (booking: typeof displayableBookings[0]) => {
        if (!user || loadingReminder) return;

        setLoadingReminder(booking.id);
        try {
            const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
            const prompt = `Generate a friendly and concise reminder message for a user about their upcoming booking. The booking is for "${booking.title}" on ${new Date(booking.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}. The details are: "${booking.details}". Just provide the message body.`;
            
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });

            const reminderMessage = response.text;

            await addNotification({
                userId: user.id,
                title: `Reminder: ${booking.title}`,
                message: reminderMessage,
            });
            
            setStatusMessage('Reminder notification has been added to your profile!');
            setRemindersSet(prev => [...prev, booking.id]);
        } catch (error) {
            console.error("Error generating reminder:", error);
            setStatusMessage("Sorry, we couldn't set the reminder at this time.");
        } finally {
            setLoadingReminder(null);
            setTimeout(() => setStatusMessage(''), 4000);
        }
    };

    const handleConfirmCancel = async () => {
        if (!bookingToCancel) return;
        try {
            await deleteBooking(bookingToCancel.id);
            setStatusMessage('Your booking has been successfully canceled.');
        } catch (error) {
            console.error('Failed to cancel booking:', error);
            setStatusMessage('Failed to cancel booking. Please try again.');
        } finally {
            setBookingToCancel(null);
            setTimeout(() => setStatusMessage(''), 4000);
        }
    };

    const handleManagerRequestSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (!roleToRequest) return;
        
        setIsSubmittingRequest(true);
        addManagerRequest({
            userId: user.id,
            userName: user.name,
            userEmail: user.email,
            requestedRole: roleToRequest,
            status: 'pending'
        });

        setTimeout(() => {
             setRequestMessage('Your request has been submitted for review!');
             setIsSubmittingRequest(false);
             setRoleToRequest('');
             setTimeout(() => setRequestMessage(''), 4000);
        }, 1000);
    };

    const handlePreferenceChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { name, checked } = e.target;
        setPreferences(prev => ({ ...prev, [name]: checked }));
    };

    const handleSavePreferences = async () => {
        if (!user) return;
        setIsSavingPrefs(true);
        setPrefsMessage('');
        try {
            await updateUserNotificationPreferences(user.id, preferences);
            setPrefsMessage('Preferences saved successfully!');
        } catch (error) {
            setPrefsMessage('Failed to save preferences.');
        } finally {
            setIsSavingPrefs(false);
            setTimeout(() => setPrefsMessage(''), 3000);
        }
    };


    const roleDisplayNameMap = {
        'admin': 'Admin',
        'event_manager': 'Event Manager',
        'restaurant_manager': 'Restaurant Manager',
        'user': 'User',
    };

    const hasRole = (role: UserRole) => user.roles.includes(role);

    const isWatchlisted = (id: string) => user.watchlist.some(item => item.id === id);

    const renderContent = () => {
        switch(activeTab) {
            case 'bookings':
                 if (displayableBookings.length === 0) {
                    return <div className="text-gray-500 dark:text-gray-400">You have no bookings.</div>;
                }
                return (
                    <div className="space-y-4">
                        {displayableBookings.map(booking => {
                            const now = new Date();
                            // Use a default time of '00:00' for events which may not have a time.
                            const bookingDateTime = new Date(`${booking.date}T${booking.time || '00:00:00'}`);
                            const hoursUntil = (bookingDateTime.getTime() - now.getTime()) / (1000 * 60 * 60);

                            const isPast = hoursUntil <= 0;
                            const isCancellable = hoursUntil > 3;
                            const isBookingUpcoming = !isPast;
                            const isReminderSet = remindersSet.includes(booking.id);
                            const isLoading = loadingReminder === booking.id;

                            return (
                                <div key={booking.id} className="bg-white dark:bg-brand-dark p-4 rounded-lg flex items-center space-x-4 border border-gray-200 dark:border-gray-700">
                                    <img src={booking.imageUrl} alt={booking.title} className={`${booking.type === 'movie' ? 'w-16 h-24' : 'w-24 h-16'} object-cover rounded-md flex-shrink-0`} />
                                    <div className="flex-grow">
                                        <h4 className="font-bold text-lg">{booking.title}</h4>
                                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{booking.details}</p>
                                        <p className="text-sm text-gray-600 dark:text-gray-300 flex items-center mt-2">
                                            <CalendarIcon />
                                            <span>{new Date(booking.date).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</span>
                                        </p>
                                    </div>
                                    <div className="flex flex-col gap-2 items-center">
                                        {isBookingUpcoming && (booking.type === 'movie' || booking.type === 'event') && (
                                            <button onClick={() => handleSetReminder(booking)} disabled={isReminderSet || isLoading} className="p-2 rounded-full text-gray-500 hover:bg-gray-200 dark:hover:bg-brand-gray disabled:opacity-50" title="Set Reminder">
                                                {isLoading ? <Spinner size="sm" /> : isReminderSet ? <BellCheckIcon /> : <BellIcon />}
                                            </button>
                                        )}
                                        {isBookingUpcoming && (
                                            <div className="relative group">
                                                <Button
                                                    onClick={() => setBookingToCancel(booking)}
                                                    variant="secondary"
                                                    className="text-xs py-1 px-3 bg-red-800/50 text-red-300 hover:bg-red-700/60 hover:text-red-200 border-0 disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:bg-red-800/50"
                                                    disabled={!isCancellable}
                                                >
                                                    Cancel
                                                </Button>
                                                {!isCancellable && (
                                                    <div className="absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-max max-w-xs px-3 py-1.5 bg-brand-dark text-white text-xs rounded-md opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none z-10 shadow-lg">
                                                        Cannot cancel within 3 hours of start time.
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                );
            case 'favorites':
                if (user.favorites.length === 0) {
                    return <div className="text-gray-500 dark:text-gray-400">You have no saved favorites.</div>;
                }

                const favoriteItems = user.favorites.map(fav => {
                    let item, page: 'movies' | 'events' | 'dining', subtitle;
                    switch (fav.type) {
                        case 'movie': item = movies.find(m => m.id === fav.id); page = 'movies'; subtitle = item?.genre; break;
                        case 'event': item = events.find(e => e.id === fav.id); page = 'events'; subtitle = `${item?.category} - ${item?.location}`; break;
                        case 'restaurant': item = restaurants.find(r => r.id === fav.id); page = 'dining'; subtitle = item?.cuisine; break;
                        default: return null;
                    }

                    if (!item) return null;
                    const title = 'title' in item ? item.title : item.name;
                    const rating = 'rating' in item ? item.rating : undefined;
                    const imageUrl = 'imageUrl' in item ? item.imageUrl : ('imageUrls' in item ? item.imageUrls[0] : '');
                    const badge = fav.type === 'movie' ? getMovieBadge(item as Movie) : null;

                    return <Card key={`${fav.type}-${item.id}`} title={title} subtitle={subtitle || ''} imageUrl={imageUrl} rating={rating} onClick={() => setPage(page, { selectedId: item.id })} badge={badge} />;
                }).filter(Boolean);

                return <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">{favoriteItems}</div>;
            case 'watchlist':
                if (user.watchlist.length === 0) {
                    return <div className="text-gray-500 dark:text-gray-400">Your watchlist is empty. Add movies to see them here!</div>;
                }
                
                const watchlistedMovies = user.watchlist
                    .map(item => movies.find(m => m.id === item.id))
                    .filter((m): m is Movie => !!m);

                return (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                        {watchlistedMovies.map(movie => {
                             const isMovieWatchlisted = isWatchlisted(movie.id);
                             const badge = getMovieBadge(movie);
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
                                                e.stopPropagation();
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
                );
            case 'preferences':
                return (
                    <div>
                        <h3 className="text-xl font-semibold mb-4">Email Notification Preferences</h3>
                        <div className="space-y-4 bg-white dark:bg-brand-dark p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                            <label className="flex items-center space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="bookings"
                                    checked={preferences.bookings}
                                    onChange={handlePreferenceChange}
                                    className="h-5 w-5 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red"
                                />
                                <span className="font-semibold">Receive email confirmations for new bookings.</span>
                            </label>
                            <label className="flex items-center space-x-3 cursor-pointer">
                                <input
                                    type="checkbox"
                                    name="updates"
                                    checked={preferences.updates}
                                    onChange={handlePreferenceChange}
                                    className="h-5 w-5 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red"
                                />
                                <span className="font-semibold">Get notified about new events and important updates.</span>
                            </label>
                        </div>
                        <div className="mt-6 flex items-center gap-4">
                            <Button onClick={handleSavePreferences} disabled={isSavingPrefs}>
                                {isSavingPrefs ? (
                                    <span className="flex items-center"><Spinner size="sm" /><span className="ml-2">Saving...</span></span>
                                ) : 'Save Preferences'}
                            </Button>
                            {prefsMessage && <p className={`text-sm ${prefsMessage.includes('Failed') ? 'text-red-500' : 'text-green-500 dark:text-green-400'}`}>{prefsMessage}</p>}
                        </div>
                    </div>
                );
            case 'manager':
                const hasPendingRequest = userManagerRequests.some(r => r.status === 'pending');
                return (
                    <div>
                        <h3 className="text-xl font-semibold mb-2">Become a Manager</h3>
                        <p className="text-gray-500 dark:text-gray-400 mb-4">Request additional roles to manage events or restaurants on Tickit.</p>
                        
                        {!hasPendingRequest && (
                             <form onSubmit={handleManagerRequestSubmit} className="bg-brand-dark p-4 rounded-lg flex items-center gap-4">
                                <select value={roleToRequest} onChange={(e) => setRoleToRequest(e.target.value as any)} className="flex-grow bg-brand-gray p-3 rounded-lg" required>
                                    <option value="">Select a role to request...</option>
                                    {!hasRole('event_manager') && <option value="event_manager">Event Manager</option>}
                                    {!hasRole('restaurant_manager') && <option value="restaurant_manager">Restaurant Manager</option>}
                                </select>
                                <Button type="submit" disabled={isSubmittingRequest || !roleToRequest}>
                                    {isSubmittingRequest ? <Spinner size="sm" /> : 'Submit Request'}
                                </Button>
                            </form>
                        )}
                        {requestMessage && <p className="text-green-400 text-center mt-4">{requestMessage}</p>}

                        <div className="mt-6">
                             <h4 className="font-semibold mb-2">Your Requests</h4>
                            {userManagerRequests.length > 0 ? (
                                <ul className="space-y-2">
                                    {userManagerRequests.map(req => (
                                        <li key={req.id} className="bg-brand-dark p-3 rounded-lg flex justify-between items-center">
                                            <span>Request for <span className="font-semibold">{roleDisplayNameMap[req.requestedRole]}</span></span>
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${ req.status === 'pending' ? 'bg-yellow-500/20 text-yellow-300' : req.status === 'approved' ? 'bg-green-500/20 text-green-300' : 'bg-red-500/20 text-red-300' }`}>
                                                {req.status}
                                            </span>
                                        </li>
                                    ))}
                                </ul>
                            ) : (
                                <p className="text-gray-500 text-sm">You haven't made any requests.</p>
                            )}
                        </div>
                    </div>
                );
            case 'support':
                return (
                    <div>
                        <h3 className="text-xl font-semibold mb-2">Help & Support</h3>
                        <p className="text-gray-500 dark:text-gray-400">For any issues, please contact our support team at support@tickit.com.</p>
                    </div>
                );
            case 'notifications':
                return (
                    <div className="space-y-4">
                        <h3 className="text-xl font-semibold">Notification History</h3>
                        {userNotifications.length === 0 ? (
                            <div className="text-gray-500 dark:text-gray-400">You have no notifications.</div>
                        ) : (
                            userNotifications.map(notification => (
                                <div key={notification.id} className="bg-white dark:bg-brand-dark p-4 rounded-lg border-l-4 border-yellow-500">
                                    <div className="flex justify-between items-start">
                                        <h4 className="font-bold text-lg">{notification.title}</h4>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">{new Date(notification.date).toLocaleString()}</span>
                                    </div>
                                    <p className="text-sm text-gray-600 dark:text-gray-300 mt-2 whitespace-pre-wrap">{notification.message}</p>
                                </div>
                            ))
                        )}
                    </div>
                );
             case 'notificationSetup':
                return <NotificationStatusCard />;
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            {statusMessage && (
                <div className={`p-3 rounded-lg mb-4 text-center text-sm ${statusMessage.startsWith('Failed') ? 'bg-red-500/20 text-red-300' : 'bg-green-500/20 text-green-300'}`}>
                    {statusMessage}
                </div>
            )}
            <div className="bg-gray-100 dark:bg-brand-gray p-8 rounded-lg shadow-lg">
                <div className="flex flex-wrap items-start justify-between mb-8">
                    <div className="flex items-center space-x-6 mb-4 md:mb-0">
                        <div className="w-24 h-24 bg-brand-red rounded-full flex items-center justify-center text-4xl font-bold text-white">
                            {user.name.charAt(0)}
                        </div>
                        <div>
                            <h2 className="text-3xl font-bold">{user.name}</h2>
                            <p className="text-gray-600 dark:text-gray-400">{user.email}</p>
                            <div className="flex flex-wrap gap-2 mt-2">
                                {user.roles.map(role => (
                                    <span key={role} className="text-xs font-semibold py-1 px-2 uppercase rounded-full text-white bg-brand-red/80">
                                        {roleDisplayNameMap[role] || role}
                                    </span>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="flex flex-col space-y-2 items-start">
                         {hasRole('admin') && <Button variant="secondary" onClick={() => setPage('admin')}>Admin Panel</Button>}
                         {hasRole('event_manager') && <Button variant="secondary" onClick={() => setPage('eventManager')}>Event Panel</Button>}
                         {hasRole('restaurant_manager') && <Button variant="secondary" onClick={() => setPage('restaurantManager')}>Restaurant Panel</Button>}
                    </div>
                </div>

                <div className="flex border-b border-gray-300 dark:border-gray-700 mb-6 overflow-x-auto">
                    <button onClick={() => setActiveTab('bookings')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 ${activeTab === 'bookings' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Booking History</button>
                    <button onClick={() => setActiveTab('favorites')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 ${activeTab === 'favorites' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Favorites</button>
                    <button onClick={() => setActiveTab('watchlist')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 ${activeTab === 'watchlist' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Watchlist</button>
                    <button onClick={() => setActiveTab('preferences')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 ${activeTab === 'preferences' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Preferences</button>
                    <button onClick={() => setActiveTab('notifications')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 relative ${activeTab === 'notifications' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>
                        Notifications
                        {unreadCount > 0 && <span className="absolute top-2 right-0 w-2.5 h-2.5 bg-brand-red rounded-full"></span>}
                    </button>
                     <button onClick={() => setActiveTab('notificationSetup')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 ${activeTab === 'notificationSetup' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Notification Setup</button>
                    <button onClick={() => setActiveTab('manager')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 ${activeTab === 'manager' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Become a Manager</button>
                    <button onClick={() => setActiveTab('support')} className={`flex-shrink-0 py-2 px-4 transition-colors duration-200 ${activeTab === 'support' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Support</button>
                </div>

                <div className="min-h-[150px]">
                    {renderContent()}
                </div>

                <div className="mt-8 pt-6 border-t border-gray-300 dark:border-gray-700 flex justify-between items-center">
                    <Button variant="secondary" onClick={handleLogout}>Log Out</Button>
                    <div>
                        <button onClick={handlePasswordReset} className="text-sm text-gray-500 dark:text-gray-400 hover:text-brand-red">Change Password</button>
                         {passwordResetMessage && <p className="text-xs text-green-400 mt-1">{passwordResetMessage}</p>}
                    </div>
                </div>
            </div>
            <Modal isOpen={!!bookingToCancel} onClose={() => setBookingToCancel(null)} title="Confirm Cancellation">
                {bookingToCancel && (
                    <div className="text-center p-4">
                        <p className="mb-6 text-lg">
                            Are you sure you want to cancel your booking for <strong className="text-brand-red">{bookingToCancel.title}</strong>?
                            <br />
                            <span className="text-sm text-gray-500 dark:text-gray-400">This action cannot be undone.</span>
                        </p>
                        <div className="flex justify-center gap-4">
                            <Button variant="secondary" onClick={() => setBookingToCancel(null)}>Keep Booking</Button>
                            <Button onClick={handleConfirmCancel} className="bg-red-600 hover:bg-red-700 focus:ring-red-500">
                                Confirm Cancellation
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default ProfileView;