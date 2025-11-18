import React, { useState, useMemo, useEffect } from 'react';
import { Restaurant, Table, Booking } from '../../types';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import CheckoutFlow from '../booking/CheckoutFlow';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';

interface RestaurantDetailPageProps {
    restaurant: Restaurant;
    onBack: () => void;
}

type DetailPageTab = 'menu' | 'timings' | 'location';

// Helper to get today's date string in YYYY-MM-DD format based on local timezone
const getTodayString = () => {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
};

// Helper to parse 12-hour time strings (e.g., "1:00 PM") into a numeric value for comparison
const parseTime = (timeStr: string): number => {
    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);
    if (modifier === 'PM' && hours < 12) {
        hours += 12;
    }
    if (modifier === 'AM' && hours === 12) { // Handle 12:00 AM (midnight)
        hours = 0;
    }
    // Returns a numeric value, e.g., 13.0 for 1:00 PM
    return hours + (minutes / 60);
};


const RestaurantDetailPage: React.FC<RestaurantDetailPageProps> = ({ restaurant, onBack }) => {
    const { isAuthenticated, openAuthModal, user } = useAuth();
    const { bookings } = useData();
    const [activeTab, setActiveTab] = useState<DetailPageTab>('menu');

    const [isBookingModalOpen, setIsBookingModalOpen] = useState(false);
    const [bookingDate, setBookingDate] = useState(getTodayString());
    const [selectedTime, setSelectedTime] = useState('');
    const [partySize, setPartySize] = useState(2);
    const [selectedTables, setSelectedTables] = useState<Table[]>([]);
    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [bookingError, setBookingError] = useState('');
    const RESERVATION_FEE = 100;

    const availableTimes = ['12:00 PM', '1:00 PM', '2:00 PM', '7:00 PM', '8:00 PM', '9:00 PM'];
    
    const bookedTableIdsForSlot = useMemo(() => {
        if (!selectedTime || !bookingDate) return new Set();
        return new Set(
            bookings
                .filter(b => 
                    b.restaurantId === restaurant.id &&
                    b.date === bookingDate &&
                    b.time === selectedTime
                )
                .flatMap(b => b.tableIds || [])
        );
    }, [bookings, restaurant.id, bookingDate, selectedTime]);

    const availableTablesForSlot = useMemo(() => {
        return (restaurant.tables || []).filter(table => !bookedTableIdsForSlot.has(table.id));
    }, [restaurant.tables, bookedTableIdsForSlot]);
    
    const totalSelectedCapacity = useMemo(() => {
        return selectedTables.reduce((sum, table) => sum + table.capacity, 0);
    }, [selectedTables]);

    const handleTableSelect = (table: Table) => {
        setBookingError('');
        const isAlreadySelected = selectedTables.some(t => t.id === table.id);
        const currentCapacity = selectedTables.reduce((sum, t) => sum + t.capacity, 0);
    
        // 1. Handle deselection: always allowed.
        if (isAlreadySelected) {
            setSelectedTables(prev => prev.filter(t => t.id !== table.id));
            return;
        }
    
        // --- Handle selection of a new table ---
    
        // 2. If the newly clicked table is sufficient by itself, it becomes the sole selection.
        if (table.capacity >= partySize) {
            setSelectedTables([table]);
            return;
        }
        
        // 3. If the current selection already meets capacity, reset selection to just this new table.
        if (currentCapacity >= partySize) {
            setSelectedTables([table]);
            return;
        }
        
        // 4. Add the new table to the current combination.
        setSelectedTables(prev => [...prev, table]);
    };

    const handleBookTableClick = () => {
        if (!isAuthenticated) openAuthModal();
        else setIsBookingModalOpen(true);
    };

    const handleProceedToCheckout = () => {
        if (!selectedTime) {
            setBookingError('Please select a time slot.');
            return;
        }
        if (selectedTables.length === 0) {
            setBookingError('Please select one or more tables.');
            return;
        }
        if (totalSelectedCapacity < partySize) {
            setBookingError(`Your selection only has capacity for ${totalSelectedCapacity}. Please select tables to accommodate ${partySize} people.`);
            return;
        }
        setIsBookingModalOpen(false);
        setIsCheckingOut(true);
    };
    
    // Reset form state when booking modal opens
    useEffect(() => {
        if (isBookingModalOpen) {
            setBookingDate(getTodayString());
            setSelectedTime('');
            setSelectedTables([]);
            setPartySize(2);
            setBookingError('');
        }
    }, [isBookingModalOpen]);

    // Reset table selections when date or time changes
    useEffect(() => {
        setSelectedTables([]);
        setBookingError('');
    }, [bookingDate, selectedTime]);

    // If the selected date is changed to today, check if the selected time is still valid
    useEffect(() => {
        if (selectedTime && bookingDate === getTodayString()) {
            const now = new Date();
            const currentHour = now.getHours() + (now.getMinutes() / 60);
            if (parseTime(selectedTime) < currentHour) {
                setSelectedTime(''); // Reset time if it's now in the past
            }
        }
    }, [bookingDate]);


    if (isCheckingOut) {
        return <CheckoutFlow 
            item={{
                title: restaurant.name,
                details: [
                    `Tables: ${selectedTables.map(t => t.id).join(', ')}`,
                    `For ${partySize} people at ${selectedTime}`
                ]
            }}
            amount={RESERVATION_FEE}
            onBack={() => setIsCheckingOut(false)}
            bookingType="dining"
            bookingData={{
                userId: user!.id,
                restaurantId: restaurant.id,
                tableIds: selectedTables.map(t => t.id).sort(),
                theatre: restaurant.name,
                date: bookingDate,
                time: selectedTime,
                quantity: partySize,
            }}
        />;
    }

    return (
        <div>
            <button onClick={onBack} className="text-brand-red mb-6 inline-block">&larr; Back to All Restaurants</button>
            <div className="md:flex gap-8">
                <div className="md:w-1/3 flex-shrink-0">
                    <img src={restaurant.imageUrls[0]} alt={restaurant.name} className="rounded-lg shadow-lg w-full aspect-[4/3] object-cover" />
                </div>
                <div className="md:w-2/3 mt-6 md:mt-0">
                    <h1 className="text-5xl font-bold">{restaurant.name}</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-lg mt-2">{restaurant.cuisine}</p>
                    <div className="flex items-center gap-2 mt-4 text-lg">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6 text-yellow-500" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        {typeof restaurant.rating === 'number' && <span className="font-bold">{restaurant.rating.toFixed(1)}</span>}
                         <span className="text-gray-500 dark:text-gray-400">&bull; {restaurant.location}</span>
                    </div>
                    <p className="mt-6 text-gray-700 dark:text-gray-300 leading-relaxed">
                        Experience the finest {restaurant.cuisine} cuisine in a cozy and elegant atmosphere. Perfect for any occasion.
                    </p>
                    <div className="flex items-center flex-wrap gap-4 mt-6">
                        {restaurant.allowsBooking && (
                            <Button onClick={handleBookTableClick} className="w-full sm:w-auto">
                                Book a Table
                            </Button>
                        )}
                    </div>
                </div>
            </div>

            <div className="mt-12">
                <div className="border-b border-gray-200 dark:border-gray-700">
                    <nav className="-mb-px flex space-x-8" aria-label="Tabs">
                        <button onClick={() => setActiveTab('menu')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg transition-colors duration-200 ${activeTab === 'menu' ? 'border-b-2 border-brand-red text-brand-red' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-gray-200'}`} role="tab" aria-selected={activeTab === 'menu'}>
                            Menu
                        </button>
                        <button onClick={() => setActiveTab('timings')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg transition-colors duration-200 ${activeTab === 'timings' ? 'border-b-2 border-brand-red text-brand-red' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-gray-200'}`} role="tab" aria-selected={activeTab === 'timings'}>
                            Timings
                        </button>
                         <button onClick={() => setActiveTab('location')} className={`whitespace-nowrap py-4 px-1 border-b-2 font-medium text-lg transition-colors duration-200 ${activeTab === 'location' ? 'border-b-2 border-brand-red text-brand-red' : 'border-transparent text-gray-500 dark:text-gray-400 hover:text-brand-dark dark:hover:text-gray-200'}`} role="tab" aria-selected={activeTab === 'location'}>
                            Location
                        </button>
                    </nav>
                </div>
                <div className="py-8">
                    {activeTab === 'menu' && (
                        <div className="space-y-8">
                            {(restaurant.menu || []).map(category => (
                                <div key={category.name}>
                                    <h3 className="text-2xl font-bold mb-4 border-l-4 border-brand-red pl-3">{category.name}</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                        {(category.items || []).map(item => (
                                            <div key={item.name} className="flex items-start gap-4 bg-gray-100 dark:bg-brand-gray p-4 rounded-lg">
                                                <img src={item.imageUrl} alt={item.name} className="w-24 h-24 object-cover rounded-md flex-shrink-0" />
                                                <div className="flex-grow">
                                                    <p className="font-semibold text-lg">{item.name}</p>
                                                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.description}</p>
                                                </div>
                                                <p className="font-bold text-lg text-brand-red whitespace-nowrap ml-4">₹{item.price}</p>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                    {activeTab === 'timings' && (
                        <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg">
                            <h3 className="text-2xl font-bold mb-4">Opening Hours</h3>
                            <div className="space-y-2 text-lg">
                                <div className="flex justify-between">
                                    <span className="font-semibold">Monday - Friday:</span>
                                    <span>{restaurant.timings?.weekday || 'Not available'}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="font-semibold">Saturday & Sunday:</span>
                                    <span>{restaurant.timings?.weekend || 'Not available'}</span>
                                </div>
                            </div>
                            {restaurant.timings?.notes && <p className="text-sm text-gray-500 dark:text-gray-400 mt-4">{restaurant.timings.notes}</p>}
                        </div>
                    )}
                    {activeTab === 'location' && (
                        <div className="space-y-4">
                            {restaurant.lat != null && restaurant.lng != null ? (
                                <div className="text-center">
                                    <a href={`https://www.google.com/maps/search/?api=1&query=${restaurant.lat},${restaurant.lng}`} target="_blank" rel="noopener noreferrer" className="inline-block">
                                        <Button variant="secondary">Open in Google Maps</Button>
                                    </a>
                                </div>
                            ) : (
                                <div className="text-center text-gray-500 dark:text-gray-400 p-8 bg-gray-100 dark:bg-brand-dark rounded-lg">
                                    <p>Location information is not available for this restaurant.</p>
                                </div>
                            )}
                        </div>
                    )}
                </div>
            </div>

            <Modal isOpen={isBookingModalOpen} onClose={() => setIsBookingModalOpen(false)} title="Reserve a Table" size="lg">
                <div className="p-2 space-y-6">
                    <div className="flex flex-wrap justify-between items-center gap-4">
                        <div>
                            <label className="block text-sm font-bold mb-2">Date</label>
                            <input type="date" value={bookingDate} onChange={e => setBookingDate(e.target.value)} min={getTodayString()} className="bg-white dark:bg-brand-dark p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red" />
                        </div>
                         <div>
                            <label className="block text-sm font-bold mb-2">Party Size</label>
                            <input 
                                type="number" 
                                value={partySize} 
                                onChange={e => {
                                    setPartySize(Math.max(1, parseInt(e.target.value) || 1));
                                    setSelectedTables([]); // Reset table selection on party size change
                                    setBookingError('');
                                }}
                                min="1" 
                                className="w-24 bg-white dark:bg-brand-dark p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red" 
                            />
                        </div>
                    </div>
                    
                    <div>
                         <label className="block text-sm font-bold mb-2">Select Time</label>
                        <div className="grid grid-cols-3 gap-3">
                            {(() => {
                                const todayString = getTodayString();
                                const isToday = bookingDate === todayString;
                                const now = new Date();
                                const currentHour = now.getHours() + (now.getMinutes() / 60);

                                return availableTimes.map(time => {
                                    const timeValue = parseTime(time);
                                    const isDisabled = isToday && timeValue < currentHour;

                                    return (
                                        <button
                                            key={time}
                                            onClick={() => !isDisabled && setSelectedTime(time)}
                                            disabled={isDisabled}
                                            className={`p-3 rounded-lg border transition text-center ${
                                                selectedTime === time
                                                    ? 'bg-brand-red border-brand-red text-white'
                                                    : isDisabled
                                                    ? 'bg-gray-100 dark:bg-gray-800 text-gray-400 dark:text-gray-500 cursor-not-allowed'
                                                    : 'bg-gray-200 dark:bg-brand-dark border-gray-300 dark:border-gray-600 hover:border-brand-red'
                                            }`}
                                        >
                                            {time}
                                        </button>
                                    );
                                });
                            })()}
                        </div>
                    </div>

                    {selectedTime && (
                         <div>
                            <label className="block text-sm font-bold mb-2">
                                Select Available Tables
                                <span className={`ml-2 font-normal ${totalSelectedCapacity > 0 && totalSelectedCapacity < partySize ? 'text-red-500' : 'text-gray-500 dark:text-gray-400'}`}>
                                    (Capacity: {totalSelectedCapacity}/{partySize})
                                </span>
                            </label>
                            <div className="grid grid-cols-3 md:grid-cols-4 gap-3 max-h-48 overflow-y-auto p-2 bg-gray-100 dark:bg-brand-dark rounded-lg">
                                {availableTablesForSlot.length > 0 ? availableTablesForSlot.map(table => {
                                    const isSelected = selectedTables.some(t => t.id === table.id);
                                    return (
                                        <button key={table.id} onClick={() => handleTableSelect(table)} className={`p-3 rounded-lg border-2 transition text-center ${isSelected ? 'bg-brand-red border-brand-red text-white' : 'bg-gray-200 dark:bg-brand-dark border-gray-300 dark:border-gray-600 hover:border-brand-red'}`}>
                                            <p className="font-bold">{table.id}</p>
                                            <p className="text-xs">Seats {table.capacity}</p>
                                        </button>
                                    );
                                }) : <p className="col-span-full text-center text-sm text-gray-500 dark:text-gray-400 py-4">No tables available for this time slot.</p>}
                            </div>
                        </div>
                    )}

                    <div className="border-t border-gray-200 dark:border-gray-700 pt-4 mt-4 flex justify-between items-center">
                        <span className="text-lg font-semibold">Reservation Fee:</span>
                        <span className="text-2xl font-bold text-brand-red">₹{RESERVATION_FEE.toFixed(2)}</span>
                    </div>

                    <div>
                        {bookingError && <p className="text-red-500 text-center text-sm mb-2">{bookingError}</p>}
                        <Button className="w-full" onClick={handleProceedToCheckout} disabled={selectedTables.length === 0 || totalSelectedCapacity < partySize}>
                            Confirm and Proceed to Pay
                        </Button>
                    </div>
                </div>
            </Modal>
        </div>
    );
};

export default RestaurantDetailPage;
