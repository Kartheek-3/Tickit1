import React, { useState, useMemo, useEffect } from 'react';
import { Event, SeatCategory } from '../../types';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import CheckoutFlow from './CheckoutFlow';

interface EventBookingPageProps {
    event: Event;
    onBack: () => void;
}

// Helper to get today's date string in YYYY-MM-DD format
const getTodayString = () => {
    const today = new Date();
    const offset = today.getTimezoneOffset();
    const todayWithOffset = new Date(today.getTime() - (offset * 60 * 1000));
    return todayWithOffset.toISOString().split('T')[0];
};


const Seat: React.FC<{ status: 'available' | 'selected' | 'booked'; label: string; onClick: () => void }> = ({ status, label, onClick }) => {
    const baseStyle = "w-7 h-7 sm:w-8 sm:h-8 rounded-md flex items-center justify-center font-bold text-[10px] sm:text-xs transition-colors duration-200";
    const statusStyle = {
        available: "bg-gray-200 dark:bg-gray-600 text-gray-700 dark:text-gray-300 hover:bg-brand-red hover:text-white cursor-pointer",
        selected: "bg-brand-red text-white cursor-pointer shadow-lg ring-2 ring-offset-2 ring-offset-gray-100 dark:ring-offset-brand-dark ring-brand-red",
        booked: "bg-gray-400 dark:bg-gray-800 text-gray-600 dark:text-gray-900 cursor-not-allowed",
    };
    return (
        <button onClick={onClick} disabled={status === 'booked'} className={`${baseStyle} ${statusStyle[status]}`}>
            {label}
        </button>
    );
};

const SeatMap: React.FC<{ category: SeatCategory; selectedSeats: string[]; onSeatSelect: (seatId: string) => void; bookedSeats: Set<string> }> = ({ category, selectedSeats, onSeatSelect, bookedSeats }) => {
    const seatsPerRow = 20;
    const numRows = Math.ceil(category.totalSeats / seatsPerRow);
    const rows = Array.from({ length: numRows }, (_, i) => String.fromCharCode(65 + i));
    const aislePosition1 = Math.floor(seatsPerRow / 4);
    const aislePosition2 = Math.floor(seatsPerRow * 3 / 4);
    let seatsRendered = 0;

    return (
        <div className="bg-gray-100 dark:bg-brand-dark p-4 md:p-6 rounded-lg flex flex-col items-center overflow-x-auto">
            <div className="w-full bg-gray-300 dark:bg-gray-700 text-center py-1 rounded-t-lg mb-6 shadow-inner min-w-[600px]">
                <span className="text-sm font-semibold tracking-widest text-gray-700 dark:text-gray-200">STAGE</span>
            </div>
            <div className="space-y-3">
                {rows.map(row => {
                    if (seatsRendered >= category.totalSeats) return null;
                    const seatsInThisRow = [];
                    for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
                        if (seatsRendered >= category.totalSeats) break;
                        
                        const seatId = `${row}${seatNum}`;
                        const isSelected = selectedSeats.includes(seatId);
                        const fullSeatId = `${category.name}-${seatId}`;
                        const isBooked = bookedSeats.has(fullSeatId);
                        const status = isBooked ? 'booked' : isSelected ? 'selected' : 'available';

                        seatsInThisRow.push(
                            <Seat key={seatId} label={seatId} status={status} onClick={() => onSeatSelect(seatId)} />
                        );
                        
                        if (seatNum === aislePosition1 || seatNum === aislePosition2) {
                            seatsInThisRow.push(<div key={`aisle-${row}-${seatNum}`} className="w-4 md:w-6" />);
                        }
                        seatsRendered++;
                    }
                    return (
                         <div key={row} className="flex items-center gap-3">
                            <span className="w-6 text-center font-semibold text-gray-500">{row}</span>
                            <div className="flex gap-2">
                                {seatsInThisRow}
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

const EventBookingPage: React.FC<EventBookingPageProps> = ({ event, onBack }) => {
    const { bookings } = useData();
    const { user } = useAuth();
    const [selectedCategory, setSelectedCategory] = useState<SeatCategory | null>(null);
    const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    
    const todayStr = useMemo(() => getTodayString(), []);
    const isEventPast = useMemo(() => event.endDate < todayStr, [event.endDate, todayStr]);
    const isMultiDayEvent = event.startDate !== event.endDate;

    const totalCapacityPerDay = useMemo(() => {
        return (event.seatCategories || []).reduce((sum, category) => sum + category.totalSeats, 0);
    }, [event.seatCategories]);

    const bookedSeatsCountByDate = useMemo(() => {
        const counts = new Map<string, number>();
        bookings
            .filter(b => b.eventId === event.id)
            .forEach(b => {
                if (b.date && b.seats) {
                    const currentCount = counts.get(b.date) || 0;
                    counts.set(b.date, currentCount + b.seats.length);
                }
            });
        return counts;
    }, [bookings, event.id]);
    
    const eventDates = useMemo(() => {
        if (!isMultiDayEvent) return [];
        const dates = [];
        const currentDate = new Date(`${event.startDate}T00:00:00Z`);
        const lastDate = new Date(`${event.endDate}T00:00:00Z`);
        
        while (currentDate <= lastDate) {
            dates.push(currentDate.toISOString().split('T')[0]);
            currentDate.setUTCDate(currentDate.getUTCDate() + 1);
        }
        return dates;
    }, [isMultiDayEvent, event.startDate, event.endDate]);

    const [selectedBookingDate, setSelectedBookingDate] = useState(() => {
        const datesSource = isMultiDayEvent ? eventDates : [event.startDate];
        // Find the first date that is not sold out AND is not in the past
        const firstAvailableDate = datesSource.find(date => {
            const isSoldOut = totalCapacityPerDay > 0 && (bookedSeatsCountByDate.get(date) || 0) >= totalCapacityPerDay;
            const isPast = date < todayStr;
            return !isSoldOut && !isPast;
        });
        // Fallback to the event's start date (it will be disabled if in the past)
        return firstAvailableDate || event.startDate;
    });


    const bookedSeatsForEvent = useMemo(() => {
        const relevantBookings = bookings.filter(b => 
            b.eventId === event.id &&
            b.date === selectedBookingDate
        );
        const allBookedSeats = relevantBookings.flatMap(b => b.seats || []);
        return new Set(allBookedSeats);
    }, [bookings, event.id, selectedBookingDate]);
    
    useEffect(() => {
        setSelectedSeats([]);
    }, [selectedBookingDate, selectedCategory]);
    
    const handleCategorySelect = (category: SeatCategory) => {
        setSelectedCategory(category);
    };

    const handleSeatSelect = (seatId: string) => {
        setSelectedSeats(prev =>
            prev.includes(seatId)
                ? prev.filter(s => s !== seatId)
                : [...prev, seatId]
        );
    };
    
    if (isEventPast) {
        return (
            <div className="max-w-6xl mx-auto">
                <button onClick={onBack} className="text-brand-red mb-4">&larr; Back to Event Details</button>
                <div className="bg-gray-100 dark:bg-brand-gray p-8 rounded-lg text-center">
                    <h2 className="text-3xl font-bold mb-4">Event Completed</h2>
                    <p className="text-gray-600 dark:text-gray-400">Booking for "{event.title}" is now closed as the event has already taken place.</p>
                </div>
            </div>
        );
    }


    if (isCheckingOut && selectedCategory) {
        return (
            <CheckoutFlow
                item={{ 
                    title: event.title, 
                    details: [
                        `Date: ${new Date(`${selectedBookingDate}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long' })}`,
                        `${selectedSeats.length} Ticket(s) - ${selectedCategory.name}`,
                        `Seats: ${selectedSeats.sort().join(', ')}`
                    ] 
                }}
                amount={selectedSeats.length * selectedCategory.price}
                onBack={() => setIsCheckingOut(false)}
                bookingType="event"
                bookingData={ user ? {
                    userId: user.id,
                    eventId: event.id,
                    theatre: event.location,
                    date: selectedBookingDate,
                    seats: selectedSeats.map(s => `${selectedCategory.name}-${s}`).sort(),
                    seatCategory: selectedCategory.name,
                } : undefined }
            />
        );
    }

    const totalPrice = selectedCategory ? selectedSeats.length * selectedCategory.price : 0;

    return (
        <div className="max-w-6xl mx-auto">
            <button onClick={onBack} className="text-brand-red mb-4">&larr; Back to Event Details</button>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <h2 className="text-3xl font-bold mb-4">Select Your Seats</h2>

                    {isMultiDayEvent && (
                        <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg mb-4">
                            <h3 className="text-xl font-semibold mb-4">1. Choose a Date</h3>
                            <div className="flex flex-wrap gap-3">
                                {eventDates.map(date => {
                                    const dateObj = new Date(`${date}T00:00:00Z`);
                                    const isSoldOut = totalCapacityPerDay > 0 && (bookedSeatsCountByDate.get(date) || 0) >= totalCapacityPerDay;
                                    const isPast = date < todayStr;
                                    const isDisabled = isSoldOut || isPast;

                                    return (
                                        <button 
                                            key={date} 
                                            onClick={() => !isDisabled && setSelectedBookingDate(date)} 
                                            disabled={isDisabled}
                                            className={`p-3 rounded-lg border transition text-center min-w-[100px] ${
                                                isDisabled
                                                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed border-gray-300 dark:border-gray-700'
                                                    : selectedBookingDate === date 
                                                    ? 'bg-brand-red border-brand-red text-white' 
                                                    : 'bg-gray-200 dark:bg-brand-dark border-gray-300 dark:border-gray-600 hover:border-brand-red'
                                            }`}
                                        >
                                            {dateObj.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', weekday: 'short' })}
                                            {isPast ? (
                                                <span className="block text-xs font-bold mt-1">COMPLETED</span>
                                            ) : isSoldOut ? (
                                                <span className="block text-xs font-bold mt-1">SOLD OUT</span>
                                            ) : null}
                                        </button>
                                    );
                                })}
                            </div>
                        </div>
                    )}
                    
                    {!selectedCategory ? (
                        <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg">
                            <h3 className="text-xl font-semibold mb-4">{isMultiDayEvent ? '2.' : '1.'} Choose a Category</h3>
                            <div className="space-y-3">
                                {(event.seatCategories || []).map(cat => (
                                    <button key={cat.name} onClick={() => handleCategorySelect(cat)} className="w-full text-left flex justify-between items-center p-4 bg-white dark:bg-brand-dark rounded-lg hover:ring-2 hover:ring-brand-red transition">
                                        <span className="font-bold text-lg">{cat.name}</span>
                                        <span className="font-semibold text-brand-red">₹{cat.price}</span>
                                    </button>
                                ))}
                            </div>
                        </div>
                    ) : (
                         <SeatMap category={selectedCategory} selectedSeats={selectedSeats} onSeatSelect={handleSeatSelect} bookedSeats={bookedSeatsForEvent} />
                    )}
                </div>
                <div>
                    <h2 className="text-3xl font-bold mb-4">Booking Summary</h2>
                    <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg space-y-4 sticky top-24">
                        <div className="flex items-start gap-4">
                            <img src={event.imageUrl} alt={event.title} className="w-24 h-20 object-cover rounded-md" />
                            <div>
                                <h3 className="text-2xl font-bold">{event.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{event.location}</p>
                            </div>
                        </div>
                         <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                             <p><strong>Date:</strong> {new Date(`${selectedBookingDate}T00:00:00Z`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            {selectedCategory ? (
                                <>
                                    <div className="flex justify-between items-center mt-2">
                                        <h4 className="font-bold text-lg">Category: {selectedCategory.name}</h4>
                                        <Button variant="secondary" onClick={() => setSelectedCategory(null)} className="text-xs py-1 px-2">Change</Button>
                                    </div>
                                    <div className="h-20 overflow-y-auto bg-gray-200 dark:bg-brand-dark p-2 rounded-md mt-2">
                                        {selectedSeats.length > 0 ? (
                                            <p className="font-mono text-center tracking-wider">{selectedSeats.sort().join(', ')}</p>
                                        ) : (
                                            <p className="text-center text-gray-500 italic">Please select your seats from the map</p>
                                        )}
                                    </div>
                                </>
                            ) : (
                                <p className="text-center text-gray-500 italic mt-4">Please choose a category to begin</p>
                            )}
                        </div>

                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 flex justify-between items-center text-xl">
                            <span className="font-bold">Total Price:</span>
                            <span className="font-bold text-brand-red">₹{totalPrice.toFixed(2)}</span>
                        </div>
                        <Button
                            className="w-full mt-4"
                            disabled={selectedSeats.length === 0}
                            onClick={() => setIsCheckingOut(true)}
                        >
                            Proceed to Pay
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default EventBookingPage;
