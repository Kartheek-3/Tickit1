// --- AUTH ---
export type UserRole = 'user' | 'admin' | 'event_manager' | 'restaurant_manager';

export interface User {
    id: string;
    email: string;
    name: string;
    roles: UserRole[];
    favorites: FavoriteItem[];
    watchlist: WatchlistItem[];
    notificationPreferences?: {
        bookings: boolean;
        updates: boolean;
    };
    password?: string;
    createdAt?: string;
    authProvider?: 'email' | 'google';
}

export interface AuthContextType {
    user: User | null;
    isAuthenticated: boolean;
    login: (email: string, password: string) => Promise<void>;
    signInWithGoogle: () => Promise<void>;
    signup: (
        email: string, 
        password: string, 
        name: string, 
        roles: UserRole[],
        addManagerRequest: (request: Omit<ManagerRequest, 'id' | 'date'>) => Promise<void>
    ) => Promise<void>;
    logout: () => Promise<void>;
    sendPasswordReset: (email: string) => Promise<void>;
    hasRole: (role: UserRole) => boolean;
    isAuthModalOpen: boolean;
    openAuthModal: () => void;
    closeAuthModal: () => void;
}

// --- ADMIN ---
export type ManagerRequestStatus = 'pending' | 'approved' | 'rejected';

export interface ManagerRequest {
    id: string;
    userId: string;
    userName: string;
    userEmail: string;
    requestedRole: 'event_manager' | 'restaurant_manager';
    status: ManagerRequestStatus;
    date: string;
}

export interface Promotion {
    id: string;
    code: string;
    description: string;
    discountType: 'percentage' | 'fixed';
    discountValue: number;
    isActive: boolean;
}

export interface Announcement {
    id: string;
    message: string;
    type: 'info' | 'warning' | 'success';
    isActive: boolean;
    createdAt: string;
    link?: string;
}

export interface RevenueData {
    movies: number;
    events: number;
    restaurants: number;
}

export interface TopItem {
    id: string;
    title: string;
    count: number;
}

export interface UserRegistrationTrend {
    date: string;
    count: number;
}

export interface AnalyticsData {
    totalRevenue: number;
    totalBookings: number;
    totalUsers: number;
    revenueBreakdown: RevenueData;
    topMovies: TopItem[];
    topEvents: TopItem[];
    topRestaurants: TopItem[];
    userRegistrations: UserRegistrationTrend[];
}

export interface AppNotification {
    id: string;
    userId: string;
    title: string;
    message: string;
    date: string;
    isRead: boolean;
}


// --- NAVIGATION ---
export type Page = 'home' | 'movies' | 'events' | 'dining' | 'profile' | 'admin' | 'eventManager' | 'restaurantManager';

export interface NavigationContextType {
    page: Page;
    params: any;
    setPage: (page: Page, params?: any) => void;
}

// --- DATA ---
export interface CastMember {
    name: string;
    imageUrl: string;
}

export interface MovieShowtime {
    theatreName: string;
    screenName: string;
    date: string; // YYYY-MM-DD
    time: string; // HH:MM
    language: string;
}

export interface Review {
    id: string;
    author: string;
    rating: number;
    comment: string;
}

export interface Movie {
    id: string;
    title: string;
    genre: string;
    rating: number;
    duration: number; // in minutes
    releaseDate: string;
    synopsis: string;
    imageUrl: string;
    trailers: { language: string; url: string; }[];
    cast: CastMember[];
    showtimes: MovieShowtime[];
    reviews: Review[];
    languages: string[];
    isFeatured?: boolean;
}

export interface SeatCategory {
    name: 'VIP' | 'Premium' | 'General';
    totalSeats: number;
    price: number;
}
export interface Artist {
    name: string;
    imageUrl: string;
}
export interface Event {
    id: string;
    managerId?: string;
    title: string;
    category: string;
    startDate: string; // YYYY-MM-DD
    endDate: string; // YYYY-MM-DD
    releaseDate: string;
    location: string;
    city: string;
    imageUrl: string;
    synopsis?: string;
    lat: number;
    lng: number;
    seatCategories: SeatCategory[];
    artists?: Artist[];
    isFeatured?: boolean;
}


export interface Offer {
    text: string;
    type: 'main' | 'secondary'; // 'main' for green, 'secondary' for light green
}

export interface Table {
    id: string; // e.g., "T1", "T2"
    capacity: number; // e.g., 2, 4, 6
}

export interface MenuItem {
    name: string;
    description: string;
    price: number;
    imageUrl: string;
}

export interface MenuCategory {
    name: string;
    items: MenuItem[];
}

export interface Restaurant {
    id: string;
    name: string;
    cuisine: string;
    rating: number;
    location: string;
    city: string;
    imageUrls: string[]; 
    lat?: number;
    lng?: number;
    priceForTwo: number;
    servesAlcohol: boolean;
    isPureVeg: boolean;
    allowsBooking: boolean;
    offers: Offer[];
    tables: Table[];
    tags?: string[]; // e.g., ["Free Dessert", "Table booking"]
    menu: MenuCategory[];
    timings: {
        weekday: string;
        weekend: string;
        notes?: string;
    };
    isFeatured?: boolean;
}

export interface Screen {
    name: string;
    seats: number;
    screenType: string;
}
  
export interface Theatre {
    id: string;
    name: string;
    location: string;
    city: string;
    screens: Screen[];
}

export interface FavoriteItem {
    id: string; // The ID of the movie/event/restaurant
    type: 'movie' | 'event' | 'restaurant';
}

export interface WatchlistItem {
    id: string; // The ID of the movie
    type: 'movie';
}

export interface Booking {
    id: string;
    userId: string;
    movieId?: string;
    eventId?: string;
    restaurantId?: string;
    tableIds?: string[]; // Multiple tables can be booked
    theatre: string; // Holds movie theatre name OR event location OR restaurant name
    date: string; // holds movie date, event start date, or restaurant booking date
    time?: string;
    seats?: string[]; // For movies: ["A1", "A2"], for events: ["VIP-B3", "VIP-B4"]
    quantity?: number; // party size for restaurant
    seatCategory?: string; // For events, e.g., "VIP", "Premium"
}


export interface DataContextType {
    loading: boolean;
    dbError: string | null;
    movies: Movie[];
    events: Event[];
    restaurants: Restaurant[];
    theatres: Theatre[];
    bookings: Booking[];
    managerRequests: ManagerRequest[];
    users: User[];
    promotions: Promotion[];
    announcements: Announcement[];
    analyticsData: AnalyticsData | null;
    notifications: AppNotification[];
    toggleFavorite: (id: string, type: 'movie' | 'event' | 'restaurant') => Promise<void>;
    toggleWatchlist: (id: string) => Promise<void>;
    addMovie: (movie: Omit<Movie, 'id'>) => Promise<void>;
    updateMovie: (id: string, updatedMovie: Partial<Omit<Movie, 'id'>>) => Promise<void>;
    deleteMovie: (id: string) => Promise<void>;
    addEvent: (event: Omit<Event, 'id'>) => Promise<void>;
    updateEvent: (id: string, updatedEvent: Partial<Omit<Event, 'id'>>) => Promise<void>;
    deleteEvent: (id: string) => Promise<void>;
    addRestaurant: (restaurant: Omit<Restaurant, 'id'>) => Promise<void>;
    updateRestaurant: (id: string, updatedRestaurant: Partial<Omit<Restaurant, 'id'>>) => Promise<void>; // Added for manager panel
    deleteRestaurant: (id: string) => Promise<void>; // Added for manager panel
    addTheatre: (theatre: Omit<Theatre, 'id'>) => Promise<void>;
    updateTheatre: (id: string, updatedTheatre: Partial<Omit<Theatre, 'id'>>) => Promise<void>;
    deleteTheatre: (id: string) => Promise<void>;
    addBooking: (booking: Omit<Booking, 'id'>) => Promise<void>;
    deleteBooking: (id: string) => Promise<void>;
    updateUserRoles: (userId: string, newRoles: UserRole[]) => Promise<void>;
    updateUserNotificationPreferences: (userId: string, preferences: { bookings: boolean; updates: boolean; }) => Promise<void>;
    addManagerRequest: (request: Omit<ManagerRequest, 'id' | 'date'>) => Promise<void>;
    updateManagerRequestStatus: (requestId: string, status: ManagerRequestStatus) => Promise<void>;
    seedDatabase: () => Promise<void>;
    addPromotion: (promotion: Omit<Promotion, 'id'>) => Promise<void>;
    updatePromotion: (id: string, updatedPromotion: Partial<Omit<Promotion, 'id'>>) => Promise<void>;
    deletePromotion: (id: string) => Promise<void>;
    addAnnouncement: (announcement: Omit<Announcement, 'id' | 'createdAt'>) => Promise<void>;
    updateAnnouncement: (id: string, updatedAnnouncement: Partial<Omit<Announcement, 'id' | 'createdAt'>>) => Promise<void>;
    deleteAnnouncement: (id: string) => Promise<void>;
    restrictUser: (userId: string, reason: string) => Promise<void>;
    deleteUserFromApp: (userId: string, reason: string) => Promise<void>;
    addNotification: (notification: Omit<AppNotification, 'id' | 'date' | 'isRead'>) => Promise<void>;
    markNotificationsAsRead: (userId: string) => Promise<void>;
}

// --- LOCATION ---
export interface LocationState {
    latitude: number | null;
    longitude: number | null;
    error: string | null;
    isLocationSelectionOpen: boolean;
}
  
export interface LocationContextType extends LocationState {
    city: string;
    setCity: (city: string) => void;
    isDetecting: boolean;
    requestLocation: () => void;
    openLocationSelection: () => void;
    closeLocationSelection: () => void;
}