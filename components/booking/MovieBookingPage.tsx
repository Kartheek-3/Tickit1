import React, { useState, useMemo } from 'react';
import { Movie, Theatre, Screen } from '../../types';
import { useData } from '../../context/DataContext';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import CheckoutFlow from './CheckoutFlow';
import Spinner from '../ui/Spinner';

interface MovieBookingPageProps {
    movie: Movie;
    bookingDetails: {
        theatre: string;
        time: string;
        date: string;
        language: string;
        screenName: string;
    };
    onBack: () => void;
}

const TICKET_PRICE = 250; // Mock price per ticket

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

const SeatMap: React.FC<{ screen: Screen; selectedSeats: string[]; onSeatSelect: (seatId: string) => void; bookedSeats: Set<string> }> = ({ screen, selectedSeats, onSeatSelect, bookedSeats }) => {
    // Defines a more realistic theatre layout
    const seatsPerRow = 18; 
    const numRows = Math.ceil(screen.seats / seatsPerRow);
    const rows = Array.from({ length: numRows }, (_, i) => String.fromCharCode(65 + i)); // Generates ['A', 'B', 'C', ...]
    
    // Position for the middle aisle
    const aislePosition = Math.floor(seatsPerRow / 2);

    let seatsRendered = 0;

    return (
        <div className="bg-gray-100 dark:bg-brand-dark p-4 md:p-6 rounded-lg flex flex-col items-center overflow-x-auto">
            <div className="w-full bg-gray-300 dark:bg-gray-700 text-center py-1 rounded-t-lg mb-6 shadow-inner min-w-[500px]">
                <span className="text-sm font-semibold tracking-widest text-gray-700 dark:text-gray-200">SCREEN</span>
            </div>
            <div className="space-y-3">
                {rows.map(row => {
                    if (seatsRendered >= screen.seats) return null;

                    const seatsInThisRow = [];
                    for (let seatNum = 1; seatNum <= seatsPerRow; seatNum++) {
                        if (seatsRendered >= screen.seats) {
                            break; // Stop if we've rendered all available seats
                        }

                        const seatId = `${row}${seatNum}`;
                        const isSelected = selectedSeats.includes(seatId);
                        const isBooked = bookedSeats.has(seatId);
                        const status = isBooked ? 'booked' : isSelected ? 'selected' : 'available';

                        seatsInThisRow.push(
                            <Seat key={seatId} label={seatId} status={status} onClick={() => onSeatSelect(seatId)} />
                        );
                        
                        // Add aisle after the specified position
                        if (seatNum === aislePosition) {
                            seatsInThisRow.push(<div key={`aisle-${row}`} className="w-4 md:w-6" />);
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


const MovieBookingPage: React.FC<MovieBookingPageProps> = ({ movie, bookingDetails, onBack }) => {
    const { theatres, bookings } = useData();
    const { user } = useAuth();
    const [selectedSeats, setSelectedSeats] = useState<string[]>([]);
    const [isCheckingOut, setIsCheckingOut] = useState(false);

    const theatre = useMemo(() => theatres.find(t => t.name === bookingDetails.theatre), [theatres, bookingDetails.theatre]);
    const screen = useMemo(() => theatre?.screens.find(s => s.name === bookingDetails.screenName), [theatre, bookingDetails.screenName]);

    // Calculate booked seats dynamically from the bookings context
    const bookedSeats = useMemo(() => {
        // Find all bookings for this specific showtime
        const relevantBookings = bookings.filter(booking =>
            booking.movieId === movie.id &&
            booking.theatre === bookingDetails.theatre &&
            booking.date === bookingDetails.date &&
            booking.time === bookingDetails.time
        );

        // Flatten all seat arrays from the relevant bookings into a single array,
        // then create a Set for efficient lookup.
        const allBookedSeats = relevantBookings.flatMap(booking => booking.seats || []);
        
        return new Set(allBookedSeats);
    }, [bookings, movie.id, bookingDetails.theatre, bookingDetails.date, bookingDetails.time]);

    const handleSeatSelect = (seatId: string) => {
        setSelectedSeats(prev =>
            prev.includes(seatId)
                ? prev.filter(s => s !== seatId)
                : [...prev, seatId]
        );
    };

    if (isCheckingOut) {
        return (
            <CheckoutFlow
                item={{ 
                    title: movie.title, 
                    details: [
                        `${selectedSeats.length} Ticket(s)`,
                        `Seats: ${selectedSeats.sort().join(', ')}`
                    ] 
                }}
                amount={selectedSeats.length * TICKET_PRICE}
                onBack={() => setIsCheckingOut(false)}
                bookingType="movie"
                bookingData={ user ? {
                    userId: user.id,
                    movieId: movie.id,
                    theatre: bookingDetails.theatre,
                    date: bookingDetails.date,
                    time: bookingDetails.time,
                    seats: selectedSeats.sort(),
                } : undefined }
            />
        );
    }
    
    if (!theatre || !screen) {
        return (
            <div>
                <button onClick={onBack} className="text-brand-red mb-4">&larr; Back</button>
                <div className="flex items-center justify-center h-64 bg-gray-100 dark:bg-brand-gray rounded-lg">
                    <Spinner size="lg" />
                    <p className="ml-4">Loading theatre details...</p>
                </div>
            </div>
        );
    }
    
    const totalPrice = selectedSeats.length * TICKET_PRICE;

    return (
        <div className="max-w-6xl mx-auto">
            <button onClick={onBack} className="text-brand-red mb-4">&larr; Back to Showtimes</button>
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2">
                    <div className="mb-4 text-center lg:text-left">
                        <h2 className="text-3xl font-bold">Select Your Seats</h2>
                        <p className="text-lg text-gray-500 dark:text-gray-400">
                            for {new Date(`${bookingDetails.date}T00:00:00`).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })} at {bookingDetails.time}
                        </p>
                    </div>
                    <SeatMap screen={screen} selectedSeats={selectedSeats} onSeatSelect={handleSeatSelect} bookedSeats={bookedSeats} />
                </div>
                <div>
                    <h2 className="text-3xl font-bold mb-4">Booking Summary</h2>
                    <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg space-y-4 sticky top-24">
                        <div className="flex items-start gap-4">
                            <img src={movie.imageUrl} alt={movie.title} className="w-24 h-36 object-cover rounded-md" />
                            <div>
                                <h3 className="text-2xl font-bold">{movie.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{movie.genre}</p>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{bookingDetails.language} - {screen.screenType}</p>
                            </div>
                        </div>
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
                            <p><strong>Theatre:</strong> {bookingDetails.theatre}</p>
                            <p><strong>Date:</strong> {new Date(`${bookingDetails.date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                            <p><strong>Time:</strong> {bookingDetails.time}</p>
                        </div>
                        <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                            <h4 className="font-bold text-lg mb-2">Selected Seats ({selectedSeats.length})</h4>
                            <div className="h-16 overflow-y-auto bg-gray-200 dark:bg-brand-dark p-2 rounded-md">
                                {selectedSeats.length > 0 ? (
                                    <p className="font-mono text-center tracking-wider">{selectedSeats.sort().join(', ')}</p>
                                ) : (
                                    <p className="text-center text-gray-500 italic">Please select your seats</p>
                                )}
                            </div>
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

export default MovieBookingPage;