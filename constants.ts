

import React from 'react';
import { Movie, Event, Restaurant, Theatre } from './types';

// Icons
// Fix: Rewriting Icon components to use React.createElement and forwardRef to avoid JSX syntax errors in a .ts file and support refs.
export const HeartIcon = React.forwardRef<SVGSVGElement, { isFavorite?: boolean }>(
    ({ isFavorite }, ref) => (
        React.createElement('svg', {
            ref,
            xmlns: "http://www.w3.org/2000/svg",
            className: "h-6 w-6",
            fill: isFavorite ? 'currentColor' : 'none',
            viewBox: "0 0 24 24",
            stroke: "currentColor"
        },
            React.createElement('path', {
                strokeLinecap: "round",
                strokeLinejoin: "round",
                strokeWidth: 2,
                d: "M4.318 6.318a4.5 4.5 0 016.364 0L12 7.672l1.318-1.354a4.5 4.5 0 116.364 6.364L12 20.364l-7.682-7.682a4.5 4.5 0 010-6.364z"
            })
        )
    )
);
HeartIcon.displayName = "HeartIcon";

export const BookmarkIcon = React.forwardRef<SVGSVGElement, { isWatchlisted?: boolean, className?: string }>(
    ({ isWatchlisted, className = "h-6 w-6" }, ref) => (
        React.createElement('svg', {
            ref,
            xmlns: "http://www.w3.org/2000/svg",
            className: className,
            fill: isWatchlisted ? 'currentColor' : 'none',
            viewBox: "0 0 24 24",
            stroke: "currentColor"
        },
            React.createElement('path', {
                strokeLinecap: "round",
                strokeLinejoin: "round",
                strokeWidth: 2,
                d: "M5 5a2 2 0 012-2h10a2 2 0 012 2v16l-7-3.5L5 21V5z"
            })
        )
    )
);
BookmarkIcon.displayName = "BookmarkIcon";


export const FacebookIcon = React.forwardRef<SVGSVGElement, {}>(({ }, ref) => (
    React.createElement('svg', {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "currentColor",
        className: "w-6 h-6"
    },
        React.createElement('path', {
            d: "M9 8h-3v4h3v12h5v-12h3.642l.358-4h-4v-1.667c0-.955.192-1.333 1.115-1.333h2.885v-5h-3.808c-3.596 0-5.192 1.583-5.192 4.615v2.385z"
        })
    )
));
FacebookIcon.displayName = "FacebookIcon";

export const TwitterIcon = React.forwardRef<SVGSVGElement, {}>(({ }, ref) => (
    React.createElement('svg', {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "currentColor",
        className: "w-6 h-6"
    },
        React.createElement('path', {
            d: "M24 4.557c-.883.392-1.832.656-2.828.775 1.017-.609 1.798-1.574 2.165-2.724-.951.564-2.005.974-3.127 1.195-.897-.957-2.178-1.555-3.594-1.555-3.179 0-5.515 2.966-4.797 6.045-4.091-.205-7.719-2.165-10.148-5.144-1.29 2.213-.669 5.108 1.523 6.574-.806-.026-1.566-.247-2.229-.616v.064c0 2.299 1.634 4.22 3.808 4.661-.58.158-1.196.195-1.823.077.621 1.956 2.423 3.379 4.565 3.419-1.796 1.407-4.066 2.245-6.524 2.245-1.33 0-2.51-.078-3.473-.214 2.21 1.425 4.833 2.249 7.617 2.249 8.19 0 12.84-6.21 12.04-13.37 1.007-.723 1.874-1.624 2.563-2.65z"
        })
    )
));
TwitterIcon.displayName = "TwitterIcon";

export const WhatsAppIcon = React.forwardRef<SVGSVGElement, {}>(({ }, ref) => (
    React.createElement('svg', {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        width: "24",
        height: "24",
        viewBox: "0 0 24 24",
        fill: "currentColor",
        className: "w-6 h-6"
    },
        React.createElement('path', {
            d: "M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.894 11.892-1.99-.001-3.956-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-.999 3.648 3.742-.981zm11.387-5.464c-.074-.124-.272-.198-.57-.347-.297-.149-1.758-.868-2.031-.967-.272-.099-.47-.149-.669.149-.198.297-.768.967-.941 1.165-.173.198-.347.223-.644.074-.297-.149-1.255-.462-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.2"
        })
    )
));
WhatsAppIcon.displayName = "WhatsAppIcon";

// Fix: Add missing CalendarIcon component
export const CalendarIcon = React.forwardRef<SVGSVGElement, { className?: string }>(({ className = "h-5 w-5 mr-2" }, ref) => (
    React.createElement('svg', {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        className: className,
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        strokeWidth: 2
    },
        React.createElement('path', {
            strokeLinecap: "round",
            strokeLinejoin: "round",
            d: "M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
        })
    )
));
CalendarIcon.displayName = "CalendarIcon";

// Fix: Add missing StarIcon component
export const StarIcon = React.forwardRef<SVGSVGElement, { className?: string }>(({ className = "w-4 h-4" }, ref) => (
    React.createElement('svg', {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        className: className,
        viewBox: "0 0 20 20",
        fill: "currentColor"
    },
        React.createElement('path', {
            d: "M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z"
        })
    )
));
StarIcon.displayName = "StarIcon";

// Fix: Add missing StadiumIcon component
export const StadiumIcon = React.forwardRef<SVGSVGElement, { className?: string }>(({ className = "h-8 w-8 mr-4 text-brand-red flex-shrink-0" }, ref) => (
    React.createElement('svg', {
        ref,
        xmlns: "http://www.w3.org/2000/svg",
        className: className,
        fill: "none",
        viewBox: "0 0 24 24",
        stroke: "currentColor",
        strokeWidth: 2
    },
        React.createElement('path', {
            strokeLinecap: "round",
            strokeLinejoin: "round",
            d: "M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z"
        })
    )
));
StadiumIcon.displayName = "StadiumIcon";


// --- DATABASE SEED DATA ---
// Fix: Add missing initial data constants for database seeding.

const getFutureDateString = (days: number): string => {
    const date = new Date();
    date.setDate(date.getDate() + days);
    return date.toISOString().split('T')[0];
};

const getPastDateString = (days: number): string => {
    const date = new Date();
    date.setDate(date.getDate() - days);
    return date.toISOString().split('T')[0];
};

export const INITIAL_THEATRES: Omit<Theatre, 'id'>[] = [
    {
        name: 'Cineplex Banjara Hills',
        location: 'Road No. 1, Banjara Hills',
        city: 'Hyderabad',
        screens: [
            { name: 'Screen 1', seats: 150, screenType: '4K Dolby Atmos' },
            { name: 'Screen 2', seats: 120, screenType: '2K' },
            { name: 'VIP Lounge', seats: 40, screenType: 'Recliner' },
        ],
    },
    {
        name: 'PVR Forum Mall',
        location: 'Kukatpally',
        city: 'Hyderabad',
        screens: [
            { name: 'Audi 1', seats: 200, screenType: 'IMAX' },
            { name: 'Audi 2', seats: 100, screenType: '4K' },
            { name: 'Audi 3', seats: 100, screenType: '4K' },
        ],
    },
    {
        name: 'PVR Andheri',
        location: 'Andheri West',
        city: 'Mumbai',
        screens: [
            { name: 'Screen 1', seats: 250, screenType: '4K Dolby Atmos' },
            { name: 'Screen 2 (Gold)', seats: 50, screenType: 'Sofa Seating' },
        ],
    },
    {
        name: 'INOX Nariman Point',
        location: 'Nariman Point',
        city: 'Mumbai',
        screens: [
            { name: 'Audi 1', seats: 300, screenType: 'IMAX Laser' },
            { name: 'Audi 2', seats: 150, screenType: '4K' },
        ],
    },
];

export const INITIAL_MOVIES: Omit<Movie, 'id'>[] = [
    {
        title: 'Kalki 2898-AD',
        genre: 'Sci-Fi/Action',
        rating: 4.8,
        duration: 181,
        releaseDate: getPastDateString(10),
        synopsis: 'A modern-day avatar of Vishnu, a Hindu god, who is believed to have descended to earth to protect the world from evil forces.',
        imageUrl: 'https://picsum.photos/400/600?random=1',
        trailers: [
            { language: 'Telugu', url: 'https://www.youtube.com/watch?v=kQDd1Ah_rSg' },
            { language: 'Hindi', url: 'https://www.youtube.com/watch?v=O4-e4nlfdRI' }
        ],
        cast: [
            { name: 'Prabhas', imageUrl: 'https://picsum.photos/200/200?random=11' },
            { name: 'Deepika Padukone', imageUrl: 'https://picsum.photos/200/200?random=12' },
            { name: 'Amitabh Bachchan', imageUrl: 'https://picsum.photos/200/200?random=13' },
        ],
        showtimes: [
            { theatreName: 'Cineplex Banjara Hills', screenName: 'Screen 1', date: getFutureDateString(0), time: '10:00', language: 'Telugu' },
            { theatreName: 'Cineplex Banjara Hills', screenName: 'Screen 1', date: getFutureDateString(0), time: '13:30', language: 'Telugu' },
            { theatreName: 'PVR Forum Mall', screenName: 'Audi 1', date: getFutureDateString(0), time: '11:00', language: 'Hindi' },
            { theatreName: 'PVR Forum Mall', screenName: 'Audi 2', date: getFutureDateString(0), time: '14:30', language: 'Telugu' },
            { theatreName: 'PVR Andheri', screenName: 'Screen 1', date: getFutureDateString(0), time: '14:00', language: 'Hindi' },
            { theatreName: 'PVR Andheri', screenName: 'Screen 1', date: getFutureDateString(1), time: '14:00', language: 'Hindi' },
            { theatreName: 'INOX Nariman Point', screenName: 'Audi 1', date: getFutureDateString(0), time: '18:00', language: 'Hindi' },
        ],
        reviews: [],
        languages: ['Telugu', 'Hindi', 'Tamil', 'English'],
        isFeatured: true,
    },
    {
        title: 'Cosmic Drift',
        genre: 'Sci-Fi',
        rating: 4.2,
        duration: 140,
        releaseDate: getPastDateString(5),
        synopsis: 'A lone astronaut must navigate a treacherous asteroid field to deliver a life-saving cargo to a distant colony.',
        imageUrl: 'https://picsum.photos/400/600?random=2',
        trailers: [{ language: 'English', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }],
        cast: [
            { name: 'Zoe Nova', imageUrl: 'https://picsum.photos/200/200?random=21' },
            { name: 'Leo Vance', imageUrl: 'https://picsum.photos/200/200?random=22' },
        ],
        showtimes: [
            { theatreName: 'PVR Forum Mall', screenName: 'Audi 1', date: getFutureDateString(1), time: '19:00', language: 'English' },
            { theatreName: 'INOX Nariman Point', screenName: 'Audi 2', date: getFutureDateString(1), time: '20:00', language: 'English' },
        ],
        reviews: [],
        languages: ['English'],
        isFeatured: false,
    },
    {
        title: 'The Last Recipe',
        genre: 'Drama',
        rating: 4.9,
        duration: 125,
        releaseDate: getFutureDateString(10),
        synopsis: 'A renowned chef on the brink of retirement embarks on a journey to rediscover the one dish that inspired his career.',
        imageUrl: 'https://picsum.photos/400/600?random=3',
        trailers: [
            { language: 'English', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' },
            { language: 'French', url: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ' }
        ],
        cast: [
            { name: 'Antoine Dubois', imageUrl: 'https://picsum.photos/200/200?random=31' },
            { name: 'Isabella Rossi', imageUrl: 'https://picsum.photos/200/200?random=32' },
        ],
        showtimes: [
            { theatreName: 'Cineplex Banjara Hills', screenName: 'VIP Lounge', date: getFutureDateString(10), time: '18:00', language: 'English' },
        ],
        reviews: [],
        languages: ['English', 'French'],
        isFeatured: true,
    },
];

export const INITIAL_EVENTS: Omit<Event, 'id'>[] = [
    {
        title: 'Hyderabad Comic Con',
        category: 'Convention',
        startDate: getFutureDateString(30),
        endDate: getFutureDateString(31),
        releaseDate: getPastDateString(10),
        location: 'Hitex Exhibition Center',
        city: 'Hyderabad',
        imageUrl: 'https://picsum.photos/400/300?random=51',
        synopsis: 'The city\'s biggest pop culture event is back! Meet artists, celebrities, and fellow fans.',
        lat: 17.456, lng: 78.373,
        seatCategories: [
            { name: 'General', totalSeats: 10000, price: 800 },
            { name: 'VIP', totalSeats: 200, price: 2500 },
        ],
        artists: [],
        isFeatured: true,
    },
    {
        title: 'Mumbai Marathon',
        category: 'Sports',
        startDate: getFutureDateString(60),
        endDate: getFutureDateString(60),
        releaseDate: getPastDateString(5),
        location: 'Gateway of India',
        city: 'Mumbai',
        imageUrl: 'https://picsum.photos/400/300?random=52',
        synopsis: 'Join thousands of runners in the annual city marathon. Various categories available.',
        lat: 18.922, lng: 72.834,
        seatCategories: [
            { name: 'General', totalSeats: 20000, price: 1500 },
        ],
        artists: [],
        isFeatured: false,
    },
];

export const INITIAL_RESTAURANTS: Omit<Restaurant, 'id'>[] = [
    {
        name: 'Paradise Biryani',
        cuisine: 'Hyderabadi',
        rating: 4.2,
        location: 'Secunderabad',
        city: 'Hyderabad',
        imageUrls: ['https://picsum.photos/400/300?random=101', 'https://picsum.photos/400/300?random=102'],
        priceForTwo: 800,
        servesAlcohol: false,
        isPureVeg: false,
        allowsBooking: true,
        offers: [{ text: '10% off on takeaway', type: 'secondary' }],
        tables: [{ id: 'T1', capacity: 4 }, { id: 'T2', capacity: 4 }, { id: 'T3', capacity: 6 }],
        tags: ["Famous Biryani", "Family Friendly"],
        menu: [],
        timings: { weekday: '11:00 AM - 11:00 PM', weekend: '11:00 AM - 11:30 PM' },
        isFeatured: true,
    },
    {
        name: 'The Fisherman\'s Wharf',
        cuisine: 'Goan',
        rating: 4.6,
        location: 'Gachibowli',
        city: 'Hyderabad',
        imageUrls: ['https://picsum.photos/400/300?random=103'],
        priceForTwo: 1800,
        servesAlcohol: true,
        isPureVeg: false,
        allowsBooking: true,
        offers: [{ text: 'Happy Hours 4PM-7PM', type: 'main' }],
        tables: [{ id: 'T1', capacity: 2 }, { id: 'T2', capacity: 4 }],
        tags: ["Live Music", "Seafood"],
        menu: [],
        timings: { weekday: '12:00 PM - 11:30 PM', weekend: '12:00 PM - 12:30 AM' },
        isFeatured: false,
    },
    {
        name: 'Leopold Cafe',
        cuisine: 'Multi-Cuisine',
        rating: 4.0,
        location: 'Colaba',
        city: 'Mumbai',
        imageUrls: ['https://picsum.photos/400/300?random=104'],
        priceForTwo: 1500,
        servesAlcohol: true,
        isPureVeg: false,
        allowsBooking: false,
        offers: [],
        tables: [],
        tags: ["Historic", "Casual Dining"],
        menu: [],
        timings: { weekday: '7:30 AM - 12:00 AM', weekend: '7:30 AM - 12:00 AM' },
        isFeatured: true,
    },
];