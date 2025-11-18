import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import Button from '../ui/Button';
import { Event, SeatCategory, Artist } from '../../types';
import Spinner from '../ui/Spinner';

type ManagerTab = 'myEvents' | 'addEdit';

const initialFormData = {
    title: '',
    category: '',
    startDate: '',
    endDate: '',
    releaseDate: '',
    location: '',
    city: '',
    imageUrl: '',
    synopsis: '',
    isFeatured: false,
};

const initialSeatCategoryData: { name: SeatCategory['name'], totalSeats: string, price: string } = {
    name: 'General' as SeatCategory['name'],
    totalSeats: '',
    price: ''
};

const initialArtistData: Artist = {
    name: '',
    imageUrl: '',
};


interface EventFormProps {
    event: Event | null;
    onSave: (data: Omit<Event, 'id'>) => Promise<void>;
    onCancel: () => void;
}

const EventForm: React.FC<EventFormProps> = ({ event, onSave, onCancel }) => {
    const [formData, setFormData] = useState(initialFormData);
    const [seatCategories, setSeatCategories] = useState<SeatCategory[]>([]);
    const [artists, setArtists] = useState<Artist[]>([]);
    const [newSeatCategory, setNewSeatCategory] = useState(initialSeatCategoryData);
    const [newArtist, setNewArtist] = useState<Artist>(initialArtistData);
    const [message, setMessage] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const inputStyle = "w-full bg-white dark:bg-brand-dark text-brand-dark dark:text-white p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red";
    const smallInputStyle = "bg-white dark:bg-brand-gray text-brand-dark dark:text-white p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-brand-red";


    useEffect(() => {
        if (event) {
            setFormData({
                title: event.title,
                category: event.category,
                startDate: event.startDate,
                endDate: event.endDate,
                releaseDate: event.releaseDate,
                location: event.location,
                city: event.city,
                imageUrl: event.imageUrl,
                synopsis: event.synopsis || '',
                isFeatured: event.isFeatured || false,
            });
            setSeatCategories(event.seatCategories || []);
            setArtists(event.artists || []);
        } else {
            setFormData(initialFormData);
            setSeatCategories([]);
            setArtists([]);
        }
    }, [event]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            setFormData(prev => ({ ...prev, [name]: (e.target as HTMLInputElement).checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };

    const handleSeatCategoryChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setNewSeatCategory(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const handleArtistChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setNewArtist(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };

    const handleAddSeatCategory = () => {
        const totalSeats = parseInt(newSeatCategory.totalSeats, 10);
        const price = parseInt(newSeatCategory.price, 10);
        if (newSeatCategory.name && !isNaN(totalSeats) && totalSeats > 0 && !isNaN(price) && price >= 0) {
            setSeatCategories(prev => [...prev, { name: newSeatCategory.name, totalSeats, price }]);
            setNewSeatCategory(initialSeatCategoryData);
        } else {
            alert('Please fill all category fields correctly.');
        }
    };
    
    const handleAddArtist = () => {
        if (newArtist.name.trim() && newArtist.imageUrl.trim()) {
            setArtists(prev => [...prev, newArtist]);
            setNewArtist(initialArtistData);
        } else {
            alert('Please provide both artist name and image URL.');
        }
    };

    const handleRemoveSeatCategory = (index: number) => {
        setSeatCategories(prev => prev.filter((_, i) => i !== index));
    };
    
    const handleRemoveArtist = (index: number) => {
        setArtists(prev => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (seatCategories.length === 0) {
            alert('Please add at least one seat category.');
            return;
        }
        setIsLoading(true);
        const eventData: Omit<Event, 'id'> = {
            ...formData,
            seatCategories,
            artists,
            imageUrl: formData.imageUrl || `https://picsum.photos/400/300?random=${Date.now()}`,
            lat: 0,
            lng: 0,
        };
        try {
            await onSave(eventData);
            setMessage(`Event "${eventData.title}" saved successfully!`);
        } catch (error) {
            setMessage('Failed to save event. Please try again.');
        } finally {
            setIsLoading(false);
            setTimeout(() => setMessage(''), 4000);
        }
    };

    return (
        <div className="bg-gray-100 dark:bg-brand-gray p-8 rounded-lg">
            <form onSubmit={handleSubmit} className="space-y-6">
                <h2 className="text-2xl font-semibold mb-2">{event ? 'Edit Event' : 'Add a New Event'}</h2>
                {message && <p className="text-green-500 dark:text-green-400 text-center">{message}</p>}
                
                <input type="text" name="title" placeholder="Event Title" value={formData.title} onChange={handleChange} className={inputStyle} required />
                <input type="text" name="category" placeholder="Category (e.g., Music, Sports)" value={formData.category} onChange={handleChange} className={inputStyle} required />
                <textarea name="synopsis" placeholder="Event Synopsis" value={formData.synopsis} onChange={handleChange} rows={3} className={inputStyle} />
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <input type="text" name="location" placeholder="Location/Venue Name" value={formData.location} onChange={handleChange} className={inputStyle} required />
                    <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} className={inputStyle} required />
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div><label className="block text-sm font-bold mb-2">Start Date</label><input type="date" name="startDate" value={formData.startDate} onChange={handleChange} className={inputStyle} required /></div>
                    <div><label className="block text-sm font-bold mb-2">End Date</label><input type="date" name="endDate" value={formData.endDate} onChange={handleChange} className={inputStyle} required /></div>
                </div>
                <div><label className="block text-sm font-bold mb-2">Ticket Release Date</label><input type="date" name="releaseDate" value={formData.releaseDate} onChange={handleChange} className={inputStyle} required /></div>
                <input type="text" name="imageUrl" placeholder="Image URL (optional)" value={formData.imageUrl} onChange={handleChange} className={inputStyle} />
                 <label className="flex items-center space-x-3 p-3 bg-white dark:bg-brand-dark rounded-lg cursor-pointer">
                    <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} className="h-5 w-5 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red" />
                    <span className="font-semibold">Feature on Homepage Carousel</span>
                </label>

                 <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-semibold">Artists</h3>
                    <div className="space-y-2">
                        {artists.map((artist, index) => (
                             <div key={index} className="bg-white dark:bg-brand-dark p-3 rounded-lg flex justify-between items-center">
                                <div className="flex items-center gap-3">
                                    <img src={artist.imageUrl} alt={artist.name} className="w-10 h-10 object-cover rounded-full"/>
                                    <p className="font-semibold">{artist.name}</p>
                                </div>
                                <Button type="button" onClick={() => handleRemoveArtist(index)} className="bg-red-800 text-xs py-1 px-2">Remove</Button>
                            </div>
                        ))}
                    </div>
                     <div className="bg-white dark:bg-brand-dark p-4 rounded-lg space-y-3">
                        <h4 className="font-semibold">Add New Artist</h4>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                            <input type="text" name="name" placeholder="Artist Name" value={newArtist.name} onChange={handleArtistChange} className={smallInputStyle}/>
                            <input type="text" name="imageUrl" placeholder="Image URL" value={newArtist.imageUrl} onChange={handleArtistChange} className={smallInputStyle}/>
                        </div>
                        <Button type="button" variant="secondary" onClick={handleAddArtist} className="w-full">Add Artist</Button>
                    </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <h3 className="text-xl font-semibold">Seat Categories</h3>
                    <div className="space-y-2">
                        {seatCategories.map((cat, index) => (
                            <div key={index} className="bg-white dark:bg-brand-dark p-3 rounded-lg flex justify-between items-center">
                                <div><p className="font-semibold">{cat.name}</p><p className="text-sm text-gray-500 dark:text-gray-400">{cat.totalSeats} seats @ ₹{cat.price} each</p></div>
                                <Button type="button" onClick={() => handleRemoveSeatCategory(index)} className="bg-red-800 text-xs py-1 px-2">Remove</Button>
                            </div>
                        ))}
                    </div>
                    <div className="bg-white dark:bg-brand-dark p-4 rounded-lg space-y-3">
                        <h4 className="font-semibold">Add New Category</h4>
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                            <select name="name" value={newSeatCategory.name} onChange={handleSeatCategoryChange} className={smallInputStyle}><option value="General">General</option><option value="Premium">Premium</option><option value="VIP">VIP</option></select>
                            <input type="number" name="totalSeats" placeholder="Total Seats" value={newSeatCategory.totalSeats} onChange={handleSeatCategoryChange} className={smallInputStyle}/>
                            <input type="number" name="price" placeholder="Price (₹)" value={newSeatCategory.price} onChange={handleSeatCategoryChange} className={smallInputStyle}/>
                        </div>
                        <Button type="button" variant="secondary" onClick={handleAddSeatCategory} className="w-full">Add Category</Button>
                    </div>
                </div>
                
                <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                    <Button type="submit" className="w-full !mt-8" disabled={isLoading}>
                         {isLoading ? <Spinner size="sm" /> : event ? 'Update Event' : 'Add Event'}
                    </Button>
                </div>
            </form>
        </div>
    );
};


const EventManagerView: React.FC = () => {
    const { hasRole, user } = useAuth();
    const { events, addEvent, updateEvent, deleteEvent } = useData();
    
    const [tab, setTab] = useState<ManagerTab>('myEvents');
    const [editingEvent, setEditingEvent] = useState<Event | null>(null);

    if (!hasRole('event_manager')) {
        return (
            <div className="text-center py-20">
                <h1 className="text-3xl font-bold text-red-500">Access Denied</h1>
                <p className="text-gray-400 mt-2">You do not have permission to view this page.</p>
            </div>
        );
    }

    const myEvents = events.filter(event => event.managerId === user?.id);

    const handleEdit = (event: Event) => {
        setEditingEvent(event);
        setTab('addEdit');
    };

    const handleAddNew = () => {
        setEditingEvent(null);
        setTab('addEdit');
    };
    
    const handleSave = async (eventData: Omit<Event, 'id'>) => {
        if (editingEvent) {
            await updateEvent(editingEvent.id, eventData);
        } else {
            await addEvent(eventData);
        }
        setTab('myEvents');
    };
    
    const handleDelete = (id: string, title: string) => {
        if (window.confirm(`Are you sure you want to delete "${title}"?`)) {
            deleteEvent(id);
        }
    };

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-8">Event Manager Panel</h1>
            <div className="flex border-b border-gray-300 dark:border-gray-700 mb-6">
                <button onClick={() => setTab('myEvents')} className={`py-2 px-4 transition-colors duration-200 ${tab === 'myEvents' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>My Events</button>
                <button onClick={handleAddNew} className={`py-2 px-4 transition-colors duration-200 ${tab === 'addEdit' && !editingEvent ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Add New</button>
            </div>

            {tab === 'myEvents' && (
                <div className="space-y-4">
                    {myEvents.map(event => (
                        <div key={event.id} className="bg-white dark:bg-brand-gray p-4 rounded-lg flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold">{event.title}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{event.location}, {event.city}</p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="secondary" onClick={() => handleEdit(event)}>Edit</Button>
                                <Button onClick={() => handleDelete(event.id, event.title)}>Delete</Button>
                            </div>
                        </div>
                    ))}
                    {myEvents.length === 0 && <p className="text-center text-gray-500">You have not created any events yet. Click 'Add New' to get started.</p>}
                </div>
            )}
            
            {tab === 'addEdit' && (
                <EventForm 
                    event={editingEvent} 
                    onSave={handleSave} 
                    onCancel={() => setTab('myEvents')} 
                />
            )}
        </div>
    );
};

export default EventManagerView;
