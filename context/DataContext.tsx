import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { Movie, Event, Restaurant, Theatre, FavoriteItem, WatchlistItem, Booking, DataContextType, UserRole, ManagerRequest, ManagerRequestStatus, User, Promotion, AnalyticsData, Announcement, RevenueData, AppNotification } from '../types';
import { useAuth } from './AuthContext';
import { db } from '../firebaseConfig';
import {
    collection,
    getDocs,
    addDoc,
    doc,
    updateDoc,
    deleteDoc,
    query,
    where,
    arrayUnion,
    arrayRemove,
    getDoc,
    writeBatch,
    Timestamp,
    onSnapshot,
} from 'firebase/firestore';
import { INITIAL_THEATRES, INITIAL_MOVIES, INITIAL_EVENTS, INITIAL_RESTAURANTS } from '../constants';
import { GoogleGenAI } from "@google/genai";

const DataContext = createContext<DataContextType | undefined>(undefined);

const MOVIE_TICKET_PRICE = 250;
const RESTAURANT_BOOKING_FEE = 100;

export const DataProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const [dbError, setDbError] = useState<string | null>(null);
    const [movies, setMovies] = useState<Movie[]>([]);
    const [events, setEvents] = useState<Event[]>([]);
    const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
    const [theatres, setTheatres] = useState<Theatre[]>([]);
    const [bookings, setBookings] = useState<Booking[]>([]);
    const [managerRequests, setManagerRequests] = useState<ManagerRequest[]>([]);
    const [users, setUsers] = useState<User[]>([]);
    const [promotions, setPromotions] = useState<Promotion[]>([]);
    const [announcements, setAnnouncements] = useState<Announcement[]>([]);
    const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
    const [notifications, setNotifications] = useState<AppNotification[]>([]);
    const { user } = useAuth();
    
    // Helper to show a browser notification for immediate feedback
    const showBrowserNotification = (title: string, body: string) => {
        if ('Notification' in window && Notification.permission === 'granted') {
            new Notification(title, {
                body,
                icon: '/favicon.svg',
            });
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                const collectionsToFetch = [
                    { name: 'movies', setter: setMovies },
                    { name: 'events', setter: setEvents },
                    { name: 'restaurants', setter: setRestaurants },
                    { name: 'theatres', setter: setTheatres },
                    { name: 'bookings', setter: setBookings },
                    { name: 'managerRequests', setter: setManagerRequests },
                    { name: 'users', setter: setUsers },
                    { name: 'promotions', setter: setPromotions },
                    { name: 'announcements', setter: setAnnouncements },
                ];

                for (const { name, setter } of collectionsToFetch) {
                    const querySnapshot = await getDocs(collection(db, name));
                    let data = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

                    // Convert Firestore Timestamps to strings for serializability
                     if (name === 'announcements') {
                        data = data.map((item: any) => ({
                            ...item,
                            createdAt: item.createdAt?.toDate ? item.createdAt.toDate().toISOString() : item.createdAt,
                        }));
                    } else if (name === 'managerRequests') {
                        data = data.map((item: any) => ({
                            ...item,
                            date: item.date?.toDate ? item.date.toDate().toISOString() : item.date
                        }));
                    } else if (name === 'movies') {
                        data = data.map((item: any) => ({
                            ...item,
                            releaseDate: item.releaseDate?.toDate ? item.releaseDate.toDate().toISOString().split('T')[0] : item.releaseDate,
                            showtimes: (item.showtimes || []).map((showtime: any) => ({
                                ...showtime,
                                date: showtime.date?.toDate ? showtime.date.toDate().toISOString().split('T')[0] : showtime.date
                            }))
                        }));
                    } else if (name === 'events') {
                        data = data.map((item: any) => ({
                            ...item,
                            startDate: item.startDate?.toDate ? item.startDate.toDate().toISOString().split('T')[0] : item.startDate,
                            endDate: item.endDate?.toDate ? item.endDate.toDate().toISOString().split('T')[0] : item.endDate,
                            releaseDate: item.releaseDate?.toDate ? item.releaseDate.toDate().toISOString().split('T')[0] : item.releaseDate,
                        }));
                    }
                    
                    setter(data as any);
                }
                setDbError(null);
            } catch (err: any) {
                console.error("Firebase Error:", err);
                if (err.code === 'unavailable' || err.code === 'permission-denied' || err.code === 'unauthenticated' || err.code === 'not-found') {
                    setDbError(err.message);
                }
            } finally {
                setLoading(false);
            }
        };

        fetchData();
    }, []);

    useEffect(() => {
        if (!user) {
            setNotifications([]);
            return;
        }

        const q = query(collection(db, 'notifications'), where('userId', '==', user.id));
        const unsubscribe = onSnapshot(q, (querySnapshot) => {
            const userNotifications = querySnapshot.docs
                .map(doc => {
                    const data = doc.data();
                    return {
                        id: doc.id,
                        ...data,
                        date: data.date?.toDate ? data.date.toDate().toISOString() : data.date,
                    } as AppNotification;
                })
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
            setNotifications(userNotifications);
        }, (error) => {
            console.error("Error listening to notifications:", error);
        });

        return () => unsubscribe();
    }, [user]);

    const generateAnalytics = (
        movies: Movie[],
        events: Event[],
        restaurants: Restaurant[],
        bookings: Booking[],
        users: User[]
    ): AnalyticsData => {
        const revenueBreakdown: RevenueData = { movies: 0, events: 0, restaurants: 0 };
        const topMoviesMap = new Map<string, number>();
        const topEventsMap = new Map<string, number>();
        const topRestaurantsMap = new Map<string, number>();

        bookings.forEach(booking => {
            if (booking.movieId) {
                const numSeats = booking.seats?.length || 0;
                revenueBreakdown.movies += numSeats * MOVIE_TICKET_PRICE;
                topMoviesMap.set(booking.movieId, (topMoviesMap.get(booking.movieId) || 0) + numSeats);

            } else if (booking.eventId) {
                const event = events.find(e => e.id === booking.eventId);
                const numSeats = booking.seats?.length || 0;
                topEventsMap.set(booking.eventId, (topEventsMap.get(booking.eventId) || 0) + numSeats);
                if (event && booking.seatCategory) {
                    const category = event.seatCategories.find(c => c.name === booking.seatCategory);
                    if (category) {
                        revenueBreakdown.events += Number(numSeats) * Number(category.price);
                    }
                }
            } else if (booking.restaurantId) {
                revenueBreakdown.restaurants += RESTAURANT_BOOKING_FEE;
                topRestaurantsMap.set(booking.restaurantId, (topRestaurantsMap.get(booking.restaurantId) || 0) + 1);
            }
        });
        
        const topMovies: { id: string, title: string, count: number }[] = Array.from(topMoviesMap.entries())
            .map(([id, count]) => ({
                id,
                title: movies.find(m => m.id === id)?.title || 'Unknown Movie',
                count
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        const topEvents: { id: string, title: string, count: number }[] = Array.from(topEventsMap.entries())
            .map(([id, count]) => ({
                id,
                title: events.find(e => e.id === id)?.title || 'Unknown Event',
                count
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        const topRestaurants: { id: string, title: string, count: number }[] = Array.from(topRestaurantsMap.entries())
            .map(([id, count]) => ({
                id,
                title: restaurants.find(r => r.id === id)?.name || 'Unknown Restaurant',
                count
            }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 5);

        const totalRevenue = revenueBreakdown.movies + revenueBreakdown.events + revenueBreakdown.restaurants;
        
        return {
            totalRevenue,
            totalBookings: bookings.length,
            totalUsers: users.length,
            revenueBreakdown,
            topMovies,
            topEvents,
            topRestaurants,
            userRegistrations: [] // Placeholder for future implementation
        };
    };

    useEffect(() => {
        if (!loading && !dbError) {
            const data = generateAnalytics(movies, events, restaurants, bookings, users);
            setAnalyticsData(data);
        }
    }, [movies, events, restaurants, bookings, users, loading, dbError]);
    
    // New useEffect for sending booking reminders
    useEffect(() => {
        // Only run if there's a logged-in user with bookings
        if (!user || bookings.length === 0) {
            return;
        }

        const checkAndSendReminders = () => {
            const now = new Date();
            // Reminders will be sent for bookings within this window (in hours)
            const REMINDER_WINDOW_HOURS = 24;

            const userBookings = bookings.filter(b => b.userId === user.id);

            userBookings.forEach(booking => {
                let itemTitle = '';
                let itemDate: Date | null = null;
                let itemType = '';
                let details = '';

                // Handle Movie Bookings
                if (booking.movieId && booking.time) {
                    const movie = movies.find(m => m.id === booking.movieId);
                    if (movie) {
                        itemTitle = movie.title;
                        itemDate = new Date(`${booking.date}T${booking.time}`);
                        itemType = 'movie screening';
                        details = `at ${booking.theatre}`;
                    }
                }
                // Handle Event Bookings
                else if (booking.eventId) {
                    const event = events.find(e => e.id === booking.eventId);
                    if (event) {
                        itemTitle = event.title;
                        // For events, remind based on the start of the day
                        itemDate = new Date(event.startDate);
                        itemType = 'event';
                        details = `at ${event.location}`;
                    }
                }

                if (itemDate && itemTitle) {
                    const hoursUntilItem = (itemDate.getTime() - now.getTime()) / (1000 * 60 * 60);
                    const reminderKey = `reminderSent_${booking.id}`;
                    const hasBeenSent = localStorage.getItem(reminderKey);

                    // Check if:
                    // 1. The booking is in the future.
                    // 2. It's within the 24-hour reminder window.
                    // 3. A reminder has not already been sent for this booking.
                    if (hoursUntilItem > 0 && hoursUntilItem <= REMINDER_WINDOW_HOURS && !hasBeenSent) {
                        
                        const notificationTitle = `Reminder: "${itemTitle}" is starting soon!`;
                        const notificationBody = `Your ${itemType} ${details} is scheduled for ${itemDate.toLocaleDateString()}.`;
                        
                        showBrowserNotification(notificationTitle, notificationBody);
                        
                        // Mark this reminder as sent to prevent duplicates
                        localStorage.setItem(reminderKey, 'true');
                    }
                }
            });
        };

        // Check for reminders every 5 minutes while the app is open
        const intervalId = setInterval(checkAndSendReminders, 5 * 60 * 1000);

        // Run once immediately when the user's data loads
        checkAndSendReminders();

        // Cleanup the interval when the component unmounts or dependencies change
        return () => clearInterval(intervalId);

    }, [user, bookings, movies, events]);

    const addNotification = async (notificationData: Omit<AppNotification, 'id' | 'date' | 'isRead'>) => {
        const newNotification = {
            ...notificationData,
            isRead: false,
            date: Timestamp.now(),
        };
        await addDoc(collection(db, 'notifications'), newNotification);
        // State will be updated by the real-time listener
    };

    const markNotificationsAsRead = async (userId: string) => {
        const unreadNotifications = notifications.filter(n => n.userId === userId && !n.isRead);
        if (unreadNotifications.length === 0) return;
    
        const batch = writeBatch(db);
        unreadNotifications.forEach(n => {
            const docRef = doc(db, 'notifications', n.id);
            batch.update(docRef, { isRead: true });
        });
    
        await batch.commit();
        // State will be updated by the real-time listener
    };

    const sendActionNotification = async (
        userData: { id: string, name: string, email: string },
        action: 'restricted' | 'deleted',
        reason: string
    ) => {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        const title = `Account Action: Your Account has been ${action.charAt(0).toUpperCase() + action.slice(1)}`;
        const prompt = `Generate a professional and clear notification email for a user whose account has been ${action}.
        - User's Name: ${userData.name}
        - Action Taken: Account ${action}
        - Reason: ${reason}
        - Start the email with "Dear ${userData.name},"
        - Explain the action and reason clearly and concisely.
        - If restricted, state that their account access is now limited to standard user functions and special privileges have been revoked.
        - If deleted, state that their account and all associated data have been permanently removed.
        - End with "Sincerely,\nThe Tickit Team".
        - Do not include a subject line. The output should be only the body of the email.`;
    
        let message = `Your account has been ${action}. Reason: ${reason}`; // Fallback message
        try {
            const response = await ai.models.generateContent({
                model: 'gemini-2.5-flash',
                contents: prompt,
            });
            message = response.text;
        } catch (error) {
            console.error("Failed to generate notification message with Gemini:", error);
        }
    
        console.log(`--- SIMULATING EMAIL ---
    To: ${userData.email}
    Subject: ${title}
    
    ${message}
    ------------------------`);
    
        await addNotification({
            userId: userData.id,
            title,
            message,
        });
    };

    const restrictUser = async (userId: string, reason: string) => {
        const userToRestrict = users.find(u => u.id === userId);
        if (!userToRestrict) throw new Error("User not found.");

        await updateUserRoles(userId, ['user']);
        await sendActionNotification(userToRestrict, 'restricted', reason);
    };
    
    const deleteUserFromApp = async (userId: string, reason: string) => {
        const userToDelete = users.find(u => u.id === userId);
        if (!userToDelete) throw new Error("User not found.");

        await sendActionNotification(userToDelete, 'deleted', reason);
    
        const batch = writeBatch(db);
    
        const userDocRef = doc(db, 'users', userId);
        batch.delete(userDocRef);
    
        const bookingsQuery = query(collection(db, 'bookings'), where('userId', '==', userId));
        const bookingsSnapshot = await getDocs(bookingsQuery);
        bookingsSnapshot.forEach(doc => batch.delete(doc.ref));
    
        await batch.commit();
    
        setUsers(prev => prev.filter(u => u.id !== userId));
        setBookings(prev => prev.filter(b => b.userId !== userId));
    };


    const toggleFavorite = async (id: string, type: 'movie' | 'event' | 'restaurant') => {
        if (!user) throw new Error("Authentication required to toggle favorites.");
        const userDocRef = doc(db, 'users', user.id);
        const favoriteItem: FavoriteItem = { id, type };

        const isFavorite = user.favorites.some(fav => fav.id === id && fav.type === type);

        if (isFavorite) {
            await updateDoc(userDocRef, { favorites: arrayRemove(favoriteItem) });
        } else {
            await updateDoc(userDocRef, { favorites: arrayUnion(favoriteItem) });
        }
        // The user object will be updated by the onSnapshot listener in AuthContext
    };

    const toggleWatchlist = async (id: string) => {
        if (!user) throw new Error("Authentication required to toggle watchlist.");
        const userDocRef = doc(db, 'users', user.id);
        const watchlistItem: WatchlistItem = { id, type: 'movie' };
        
        const isWatchlisted = user.watchlist.some(item => item.id === id);

        if (isWatchlisted) {
            await updateDoc(userDocRef, { watchlist: arrayRemove(watchlistItem) });
        } else {
            await updateDoc(userDocRef, { watchlist: arrayUnion(watchlistItem) });
        }
    };
    
    // Generic CRUD operations
    const addDocToCollection = async <T extends object>(collectionName: string, data: T, setter: React.Dispatch<React.SetStateAction<any[]>>): Promise<void> => {
        const docRef = await addDoc(collection(db, collectionName), data as any);
        setter(prev => [...prev, { id: docRef.id, ...data }]);
    };

    const updateDocInCollection = async <T extends object>(collectionName: string, id: string, updatedData: Partial<T>, setter: React.Dispatch<React.SetStateAction<any[]>>): Promise<void> => {
        const docRef = doc(db, collectionName, id);
        await updateDoc(docRef, updatedData as any);
        setter(prev => prev.map(item => item.id === id ? { ...item, ...updatedData } : item));
    };

    const deleteDocFromCollection = async (collectionName: string, id: string, setter: React.Dispatch<React.SetStateAction<any[]>>): Promise<void> => {
        await deleteDoc(doc(db, collectionName, id));
        setter(prev => prev.filter(item => item.id !== id));
    };

    const addMovie = (movie: Omit<Movie, 'id'>) => addDocToCollection('movies', movie, setMovies);
    const updateMovie = (id: string, updatedMovie: Partial<Omit<Movie, 'id'>>) => updateDocInCollection('movies', id, updatedMovie, setMovies);
    const deleteMovie = (id: string) => deleteDocFromCollection('movies', id, setMovies);

    const addEvent = async (event: Omit<Event, 'id'>) => {
        if (!user) throw new Error("Authentication required.");
        const eventWithManager = { ...event, managerId: user.id };
        const docRef = await addDoc(collection(db, 'events'), eventWithManager);
        setEvents(prev => [...prev, { id: docRef.id, ...eventWithManager }]);
        
        // Simulate email notification to opted-in users
        const optedInUsers = users.filter(u => u.notificationPreferences?.updates);
        if (optedInUsers.length > 0) {
            const emailBody = `Hello,\n\nA new event has been added that you might be interested in:\n\nEvent: ${event.title}\nCategory: ${event.category}\nLocation: ${event.location}, ${event.city}\nDates: ${event.startDate} to ${event.endDate}\n\nBook your tickets now on Tickit!`;
            console.log(`--- SIMULATING NEW EVENT EMAIL BLAST ---
A new event "${event.title}" has been added in ${event.city}.
Sending email notifications to ${optedInUsers.length} user(s).
Example recipient: ${optedInUsers[0].email}

Example Email Body:
${emailBody}
-------------------------------------------`);
        }
    };
    const updateEvent = (id: string, updatedEvent: Partial<Omit<Event, 'id'>>) => updateDocInCollection('events', id, updatedEvent, setEvents);
    
    const deleteEvent = async (id: string) => {
        const eventToDelete = events.find(e => e.id === id);
        if (eventToDelete) {
            const affectedBookings = bookings.filter(b => b.eventId === id);
            
            for (const booking of affectedBookings) {
                await addNotification({
                    userId: booking.userId,
                    title: "Event Cancelled",
                    message: `The event "${eventToDelete.title}" you booked has been cancelled. Your booking has been automatically cancelled and a refund has been processed.`,
                });
                const userToNotify = users.find(u => u.id === booking.userId);
                if (userToNotify && userToNotify.notificationPreferences?.bookings) {
                    console.log(`--- SIMULATING EVENT CANCELLATION EMAIL ---
To: ${userToNotify.email}
Subject: Important: Event "${eventToDelete.title}" Cancelled

Dear ${userToNotify.name},
We're writing to inform you that the event "${eventToDelete.title}" has been cancelled. Your booking has been automatically cancelled and a full refund has been processed. We apologize for any inconvenience.

Sincerely,
The Tickit Team
-------------------------------------------`);
                }
                await deleteDoc(doc(db, 'bookings', booking.id));
            }
            setBookings(prev => prev.filter(b => b.eventId !== id));
             // Show browser notification for the admin/manager performing the action
            showBrowserNotification('Event Deleted', `The event "${eventToDelete.title}" has been removed. Affected users have been notified.`);
        }
        await deleteDocFromCollection('events', id, setEvents);
    };
    
    const addRestaurant = (restaurant: Omit<Restaurant, 'id'>) => addDocToCollection('restaurants', restaurant, setRestaurants);
    const updateRestaurant = (id: string, updatedRestaurant: Partial<Omit<Restaurant, 'id'>>) => updateDocInCollection('restaurants', id, updatedRestaurant, setRestaurants);
    const deleteRestaurant = async (id: string) => {
        const restaurantToDelete = restaurants.find(r => r.id === id);
        if (restaurantToDelete) {
            const today = new Date().toISOString().split('T')[0];
            const affectedBookings = bookings.filter(b => b.restaurantId === id && b.date >= today);
            for (const booking of affectedBookings) {
                await addNotification({
                    userId: booking.userId,
                    title: "Restaurant Closed",
                    message: `The restaurant "${restaurantToDelete.name}" where you have a reservation has closed. Your booking has been cancelled.`,
                });
                const userToNotify = users.find(u => u.id === booking.userId);
                if (userToNotify && userToNotify.notificationPreferences?.bookings) {
                     console.log(`--- SIMULATING RESTAURANT CLOSURE EMAIL ---
To: ${userToNotify.email}
Subject: Important: Your Reservation at "${restaurantToDelete.name}"

Dear ${userToNotify.name},
We're writing to inform you that "${restaurantToDelete.name}" has been removed from our platform. Your upcoming reservation has been cancelled. We apologize for any inconvenience.

Sincerely,
The Tickit Team
-------------------------------------------`);
                }
                await deleteDoc(doc(db, 'bookings', booking.id));
            }
            setBookings(prev => prev.filter(b => !affectedBookings.some(ab => ab.id === b.id)));
    
            const usersWhoFavorited = users.filter(u => u.favorites.some(f => f.type === 'restaurant' && f.id === id));
            for (const user of usersWhoFavorited) {
                await addNotification({
                    userId: user.id,
                    title: "Favorite Restaurant Removed",
                    message: `One of your favorite restaurants, "${restaurantToDelete.name}", has been removed from our platform.`,
                });
                if (user.notificationPreferences?.updates) {
                     console.log(`--- SIMULATING FAVORITE RESTAURANT REMOVAL EMAIL ---
To: ${user.email}
Subject: Update on Your Favorite Restaurant

Dear ${user.name},
We're writing to inform you that one of your favorite restaurants, "${restaurantToDelete.name}", has been removed from our platform.

Sincerely,
The Tickit Team
-------------------------------------------`);
                }
            }
            // Show browser notification for the manager
            showBrowserNotification('Restaurant Removed', `The restaurant "${restaurantToDelete.name}" has been removed. Affected users have been notified.`);
        }
        await deleteDocFromCollection('restaurants', id, setRestaurants);
    };
    
    const addTheatre = (theatre: Omit<Theatre, 'id'>) => addDocToCollection('theatres', theatre, setTheatres);
    const updateTheatre = (id: string, updatedTheatre: Partial<Omit<Theatre, 'id'>>) => updateDocInCollection('theatres', id, updatedTheatre, setTheatres);
    const deleteTheatre = (id: string) => deleteDocFromCollection('theatres', id, setTheatres);

    const addBooking = async (booking: Omit<Booking, 'id'>) => {
        const docRef = await addDoc(collection(db, 'bookings'), booking);
        setBookings(prev => [...prev, { id: docRef.id, ...booking }]);

        let itemName = '';
        if (booking.movieId) itemName = movies.find(m => m.id === booking.movieId)?.title || 'a movie';
        else if (booking.eventId) itemName = events.find(e => e.id === booking.eventId)?.title || 'an event';
        else if (booking.restaurantId) itemName = restaurants.find(r => r.id === booking.restaurantId)?.name || 'a restaurant';
    
        // Show browser notification for immediate feedback
        showBrowserNotification('Booking Confirmed!', `Your booking for "${itemName}" has been successfully confirmed.`);

        const currentUser = users.find(u => u.id === booking.userId);
        if (currentUser && currentUser.notificationPreferences?.bookings) {
            const emailBody = `Dear ${currentUser.name},\n\nThis is a confirmation for your booking of "${itemName}".\nDetails:\nVenue: ${booking.theatre}\nDate: ${booking.date}\nTime: ${booking.time || 'N/A'}\n\nThank you for using Tickit!\n`;
            console.log(`--- SIMULATING BOOKING CONFIRMATION EMAIL ---
To: ${currentUser.email}
Subject: Your Tickit Booking Confirmation for "${itemName}"

${emailBody}
-------------------------------------------`);
            
            await addNotification({
                userId: currentUser.id,
                title: "Booking Confirmed!",
                message: `Your booking for "${itemName}" has been successfully confirmed. You can view the details in your profile under 'Booking History'.`,
            });
        }
    };
    const deleteBooking = async (id: string) => {
        const bookingToDelete = bookings.find(b => b.id === id);
        if (bookingToDelete) {
            let itemName = '';
            if (bookingToDelete.movieId) itemName = movies.find(m => m.id === bookingToDelete.movieId)?.title || 'your movie booking';
            else if (bookingToDelete.eventId) itemName = events.find(e => e.id === bookingToDelete.eventId)?.title || 'your event booking';
            else if (bookingToDelete.restaurantId) itemName = restaurants.find(r => r.id === bookingToDelete.restaurantId)?.name || 'your restaurant reservation';
    
            await addNotification({
                userId: bookingToDelete.userId,
                title: "Booking Cancelled",
                message: `Your booking for "${itemName}" has been successfully cancelled.`,
            });
            // Show browser notification for immediate feedback
            showBrowserNotification('Booking Cancelled', `Your booking for "${itemName}" has been successfully cancelled.`);
        }
        await deleteDocFromCollection('bookings', id, setBookings);
    };

    const updateUserRoles = async (userId: string, newRoles: UserRole[]) => {
        await updateDoc(doc(db, 'users', userId), { roles: newRoles });
        setUsers(prev => prev.map(u => u.id === userId ? { ...u, roles: newRoles } : u));
    };
    
    const updateUserNotificationPreferences = async (userId: string, preferences: { bookings: boolean; updates: boolean; }) => {
        const userDocRef = doc(db, 'users', userId);
        await updateDoc(userDocRef, { notificationPreferences: preferences });
        // The onSnapshot listener in AuthContext will handle updating the local user state
    };
    
    const addManagerRequest = async (request: Omit<ManagerRequest, 'id' | 'date'>) => {
        const requestWithDate = { ...request, date: Timestamp.now() };
        const docRef = await addDoc(collection(db, 'managerRequests'), requestWithDate);
        setManagerRequests(prev => [...prev, { ...requestWithDate, id: docRef.id, date: requestWithDate.date.toDate().toISOString() }]);

        const admins = users.filter(u => u.roles.includes('admin'));
        for (const admin of admins) {
            await addNotification({
                userId: admin.id,
                title: "New Manager Request",
                message: `A new manager request has been submitted by ${request.userName} (${request.userEmail}) for the role of ${request.requestedRole.replace('_', ' ')}.`,
            });
        }
    };

    const updateManagerRequestStatus = async (requestId: string, status: ManagerRequestStatus) => {
        const request = managerRequests.find(r => r.id === requestId);
        if (!request) return;

        const requestDocRef = doc(db, 'managerRequests', requestId);
        await updateDoc(requestDocRef, { status });

        if (status === 'approved') {
            const userDocRef = doc(db, 'users', request.userId);
            const userDoc = await getDoc(userDocRef);
            if (userDoc.exists()) {
                const currentRoles = userDoc.data().roles || [];
                const newRoles = [...new Set([...currentRoles, request.requestedRole])];
                await updateDoc(userDocRef, { roles: newRoles });
                 // Manually update local user state as snapshot listener is in AuthContext
                setUsers(prevUsers => prevUsers.map(u => u.id === request.userId ? { ...u, roles: newRoles } : u));
            }
        }
        
        setManagerRequests(prev => prev.map(r => r.id === requestId ? { ...r, status } : r));
    };

    const seedDatabase = async () => {
        const batch = writeBatch(db);
        
        INITIAL_THEATRES.forEach(theatre => {
            const docRef = doc(collection(db, 'theatres'));
            batch.set(docRef, theatre);
        });
        INITIAL_MOVIES.forEach(movie => {
            const docRef = doc(collection(db, 'movies'));
            batch.set(docRef, movie);
        });
        INITIAL_EVENTS.forEach(event => {
            const docRef = doc(collection(db, 'events'));
            batch.set(docRef, event);
        });
        INITIAL_RESTAURANTS.forEach(restaurant => {
            const docRef = doc(collection(db, 'restaurants'));
            batch.set(docRef, restaurant);
        });
        
        await batch.commit();
        window.location.reload(); // Reload to fetch the new data
    };
    
    const addPromotion = (promotion: Omit<Promotion, 'id'>) => addDocToCollection('promotions', promotion, setPromotions);
    const updatePromotion = (id: string, updatedPromotion: Partial<Omit<Promotion, 'id'>>) => updateDocInCollection('promotions', id, updatedPromotion, setPromotions);
    const deletePromotion = (id: string) => deleteDocFromCollection('promotions', id, setPromotions);
    
    const addAnnouncement = async (announcement: Omit<Announcement, 'id' | 'createdAt'>) => {
        const announcementWithDate = { ...announcement, createdAt: Timestamp.now() };
        const docRef = await addDoc(collection(db, 'announcements'), announcementWithDate);
        setAnnouncements(prev => [...prev, { ...announcementWithDate, id: docRef.id, createdAt: announcementWithDate.createdAt.toDate().toISOString() }].sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()));
        
        if (announcement.isActive) {
            const optedInUsers = users.filter(u => u.notificationPreferences?.updates);
            if (optedInUsers.length > 0) {
                console.log(`--- SIMULATING IMPORTANT UPDATE EMAIL BLAST ---
An announcement has been made: "${announcement.message}"
Sending email notifications to ${optedInUsers.length} user(s).
Example recipient: ${optedInUsers[0].email}
-------------------------------------------`);
            }
        }
    };
    const updateAnnouncement = (id: string, updatedAnnouncement: Partial<Omit<Announcement, 'id' | 'createdAt'>>) => updateDocInCollection('announcements', id, updatedAnnouncement, setAnnouncements);
    const deleteAnnouncement = (id: string) => deleteDocFromCollection('announcements', id, setAnnouncements);

    const value: DataContextType = {
        loading,
        dbError,
        movies,
        events,
        restaurants,
        theatres,
        bookings,
        managerRequests,
        users,
        promotions,
        announcements: announcements.sort((a,b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()),
        analyticsData,
        notifications,
        toggleFavorite,
        toggleWatchlist,
        addMovie,
        updateMovie,
        deleteMovie,
        addEvent,
        updateEvent,
        deleteEvent,
        addRestaurant,
        updateRestaurant,
        deleteRestaurant,
        addTheatre,
        updateTheatre,
        deleteTheatre,
        addBooking,
        deleteBooking,
        updateUserRoles,
        updateUserNotificationPreferences,
        addManagerRequest,
        updateManagerRequestStatus,
        seedDatabase,
        addPromotion,
        updatePromotion,
        deletePromotion,
        addAnnouncement,
        updateAnnouncement,
        deleteAnnouncement,
        restrictUser,
        deleteUserFromApp,
        addNotification,
        markNotificationsAsRead,
    };

    return <DataContext.Provider value={value}>{children}</DataContext.Provider>;
};

export const useData = (): DataContextType => {
    const context = useContext(DataContext);
    if (context === undefined) {
        throw new Error('useData must be used within a DataProvider');
    }
    return context;
};