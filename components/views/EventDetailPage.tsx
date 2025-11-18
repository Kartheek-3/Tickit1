import React, { useState, useMemo } from 'react';
import { Event } from '../../types';
import Button from '../ui/Button';
import EventBookingPage from '../booking/EventBookingPage';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import { HeartIcon, FacebookIcon, TwitterIcon, WhatsAppIcon, CalendarIcon, StadiumIcon } from '../../constants';

interface EventDetailPageProps {
    event: Event;
    onBack: () => void;
}

const CalendarPlusIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 mr-2" fill="none" viewBox="0 0 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 14v4m-2-2h4" />
    </svg>
);


const EventDetailPage: React.FC<EventDetailPageProps> = ({ event, onBack }) => {
    const { isAuthenticated, openAuthModal, user } = useAuth();
    const { toggleFavorite, bookings } = useData();
    const [isBooking, setIsBooking] = useState(false);

    const isEventFavorite = user ? user.favorites.some(fav => fav.id === event.id && fav.type === 'event') : false;

    const isSoldOut = useMemo(() => {
        const totalCapacityPerDay = (event.seatCategories || []).reduce((sum, category) => sum + category.totalSeats, 0);
        if (totalCapacityPerDay === 0) return false;

        const dates = [];
        const currentDate = new Date(`${event.startDate}T00:00:00Z`);
        const lastDate = new Date(`${event.endDate}T00:00:00Z`);

        while (currentDate <= lastDate) {
            dates.push(currentDate.toISOString().split('T')[0]);
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
        }

        const bookedSeatsCountByDate = new Map<string, number>();
        bookings
            .filter(b => b.eventId === event.id)
            .forEach(b => {
                if (b.date && b.seats) {
                    const currentCount = bookedSeatsCountByDate.get(b.date) || 0;
                    bookedSeatsCountByDate.set(b.date, currentCount + b.seats.length);
                }
            });
        
        return dates.every(date => (bookedSeatsCountByDate.get(date) || 0) >= totalCapacityPerDay);
    }, [event, bookings]);
    
    const handleShare = (platform: 'facebook' | 'twitter' | 'whatsapp') => {
        const url = window.location.href;
        const text = `Check out this event: ${event.title}!`;
        const encodedUrl = encodeURIComponent(url);
        const encodedText = encodeURIComponent(text);
        let shareUrl = '';
    
        switch (platform) {
            case 'facebook': shareUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`; break;
            case 'twitter': shareUrl = `https://twitter.com/intent/tweet?url=${encodedUrl}&text=${encodedText}`; break;
            case 'whatsapp': shareUrl = `https://api.whatsapp.com/send?text=${encodedText}%20${encodedUrl}`; break;
        }
    
        if (shareUrl) {
            window.open(shareUrl, '_blank', 'noopener,noreferrer');
        }
    };
    
    const handleAuthAction = (action: () => void) => {
        if (!isAuthenticated) {
            openAuthModal();
            return;
        }
        action();
    };

    const handleBookNow = () => {
        if (!isAuthenticated) {
            openAuthModal();
        } else {
            setIsBooking(true);
        }
    };

    const handleAddToCalendar = () => {
        // Dates are YYYY-MM-DD strings. new Date() parses them as UTC midnight.
        // We use UTC methods to avoid any local timezone-related date shifts.
        const startDate = new Date(event.startDate);
        
        const endDate = new Date(event.endDate);
        // For an all-day event, the DTEND is the start of the next day (exclusive).
        endDate.setUTCDate(endDate.getUTCDate() + 1);
    
        const formatICSDate = (date: Date): string => {
            return date.toISOString().slice(0, 10).replace(/-/g, '');
        };
    
        const icsContent = [
            'BEGIN:VCALENDAR',
            'VERSION:2.0',
            'BEGIN:VEVENT',
            `SUMMARY:${event.title}`,
            `DTSTART;VALUE=DATE:${formatICSDate(startDate)}`,
            `DTEND;VALUE=DATE:${formatICSDate(endDate)}`,
            `LOCATION:${event.location}`,
            `DESCRIPTION:${(event.synopsis || '').replace(/,/g, '\\,').replace(/\n/g, '\\n')}`,
            'END:VEVENT',
            'END:VCALENDAR'
        ].join('\r\n');
    
        const blob = new Blob([icsContent], { type: 'text/calendar;charset=utf-8' });
        const url = URL.createObjectURL(blob);
    
        const link = document.createElement('a');
        link.href = url;
        const filename = `${event.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.ics`;
        link.setAttribute('download', filename);
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
    };
    
    const formatDateRange = (start: string, end: string) => {
        const startDate = new Date(start);
        const endDate = new Date(end);
        const startFormatted = startDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long' });
        const endFormatted = endDate.toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

        if (start === end) {
            return new Date(start).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
        }
        return `${startFormatted} - ${endFormatted}`;
    };

    if (isBooking) {
        return (
           <EventBookingPage event={event} onBack={() => setIsBooking(false)} />
        );
    }

    return (
        <div>
            <button onClick={onBack} className="text-brand-red mb-6 inline-block">&larr; Back to All Events</button>
            <div className="md:flex gap-8">
                <div className="md:w-1/3 flex-shrink-0">
                    <img src={event.imageUrl} alt={event.title} className="rounded-lg shadow-lg w-full aspect-[4/3] object-cover" />
                </div>
                <div className="md:w-2/3 mt-6 md:mt-0">
                    <span className="text-brand-red font-semibold uppercase">{event.category}</span>
                    <h1 className="text-5xl font-bold mt-1">{event.title}</h1>
                    
                    <div className="mt-6 flex flex-col md:flex-row gap-6 bg-gray-100 dark:bg-brand-gray p-6 rounded-lg border border-gray-200 dark:border-gray-700">
                        <div className="flex items-center flex-1">
                            <CalendarIcon className="h-8 w-8 mr-4 text-brand-red flex-shrink-0" />
                            <div>
                                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">DATE & TIME</p>
                                <p className="text-lg font-bold text-brand-dark dark:text-white">{formatDateRange(event.startDate, event.endDate)}</p>
                            </div>
                        </div>
                        <div className="flex items-center flex-1">
                            <StadiumIcon className="h-8 w-8 mr-4 text-brand-red flex-shrink-0" />
                            <div>
                                <p className="text-sm font-semibold text-gray-500 dark:text-gray-400">VENUE</p>
                                <p className="text-lg font-bold text-brand-dark dark:text-white">{event.location}</p>
                            </div>
                        </div>
                    </div>

                    <p className="mt-6 text-gray-700 dark:text-gray-300 leading-relaxed">{event.synopsis || 'More details about this event will be available soon.'}</p>
                    
                     <div className="mt-6 bg-gray-100 dark:bg-brand-gray p-4 rounded-lg">
                        <h3 className="text-xl font-bold mb-3">Ticket Categories</h3>
                        <div className="space-y-2">
                            {(event.seatCategories || []).map(cat => (
                                <div key={cat.name} className="flex justify-between items-center bg-white dark:bg-brand-dark p-3 rounded-md">
                                    <span className="font-semibold">{cat.name}</span>
                                    <span className="text-brand-red font-bold">₹{cat.price.toLocaleString()}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    <div className="flex items-center flex-wrap gap-4 mt-6">
                        <Button onClick={handleBookNow} className="w-full sm:w-auto" disabled={isSoldOut}>
                            {isSoldOut ? 'Sold Out' : 'Book Tickets'}
                        </Button>
                        <Button variant="secondary" onClick={handleAddToCalendar} className="w-full sm:w-auto flex items-center">
                            <CalendarPlusIcon />
                            <span>Add to Calendar</span>
                        </Button>
                        <button
                            onClick={() => handleAuthAction(() => toggleFavorite(event.id, 'event'))}
                            className={`p-3 rounded-full transition ${isEventFavorite ? 'text-brand-red bg-red-500/20' : 'text-gray-500 dark:text-gray-400 bg-gray-200 dark:bg-brand-dark hover:bg-gray-300 dark:hover:bg-gray-700'}`}
                            aria-label={isEventFavorite ? 'Remove from favorites' : 'Add to favorites'}
                        >
                            <HeartIcon isFavorite={isEventFavorite} />
                        </button>
                    </div>
                     <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700 flex items-center gap-4">
                        <p className="text-gray-700 dark:text-gray-300 font-semibold">Share:</p>
                        <button onClick={() => handleShare('facebook')} className="text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-white transition" aria-label="Share on Facebook"><FacebookIcon /></button>
                        <button onClick={() => handleShare('twitter')} className="text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-white transition" aria-label="Share on Twitter"><TwitterIcon /></button>
                        <button onClick={() => handleShare('whatsapp')} className="text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-white transition" aria-label="Share on WhatsApp"><WhatsAppIcon /></button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventDetailPage;
