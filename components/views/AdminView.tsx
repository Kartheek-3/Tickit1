import React, { useState, useMemo, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import { Movie, CastMember, MovieShowtime, Theatre, Screen, ManagerRequest, User, UserRole, Promotion, AnalyticsData, Announcement } from '../../types';
import Spinner from '../ui/Spinner';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { storage } from '../../firebaseConfig';


const roleDisplayNameMap: { [key in UserRole]: string } = {
    'admin': 'Admin',
    'event_manager': 'Event Manager',
    'restaurant_manager': 'Restaurant Manager',
    'user': 'User',
};
const allRoles: UserRole[] = ['admin', 'event_manager', 'restaurant_manager'];

const initialMovieState: Omit<Movie, 'id' | 'rating' | 'duration' | 'languages'> & { rating: string, duration: string, languages: string, isFeatured: boolean } = {
    title: '', genre: '', rating: '', imageUrl: '', synopsis: '',
    trailers: [], duration: '', releaseDate: '', cast: [], showtimes: [], reviews: [], languages: '', isFeatured: false,
};

interface MovieFormProps {
    movie?: Movie | null;
    onSave: (movie: Omit<Movie, 'id'>) => Promise<void>;
    onCancel: () => void;
    theatres: Theatre[];
}

const MovieForm: React.FC<MovieFormProps> = ({ movie, onSave, onCancel, theatres }) => {
    const [formData, setFormData] = useState(initialMovieState);
    const [castMember, setCastMember] = useState<CastMember>({ name: '', imageUrl: '' });
    
    const initialShowtimeState = { theatreName: '', screenName: '', date: '', time: '', language: '' };
    const [newShowtime, setNewShowtime] = useState(initialShowtimeState);
    const [newTrailer, setNewTrailer] = useState({ language: '', url: '' });
    
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const selectedTheatreForShowtime = useMemo(() => {
        return theatres.find(t => t.name === newShowtime.theatreName);
    }, [newShowtime.theatreName, theatres]);

    React.useEffect(() => {
        if (movie) {
            setFormData({
                ...initialMovieState,
                ...movie,
                rating: String(movie.rating || ''),
                duration: String(movie.duration || ''),
                languages: (movie.languages || []).join(', '),
                trailers: movie.trailers || [],
                cast: movie.cast || [],
                showtimes: movie.showtimes || [],
                reviews: movie.reviews || [],
                isFeatured: movie.isFeatured || false,
            });
        } else {
            setFormData(initialMovieState);
        }
    }, [movie]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        setFormData(prev => ({ ...prev, [e.target.name]: e.target.value }));
    };
    
    const inputStyle = "w-full bg-white dark:bg-brand-dark text-brand-dark dark:text-white p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red";
    const smallInputStyle = "bg-white dark:bg-brand-gray text-brand-dark dark:text-white p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-brand-red";

    const handleAddCast = () => {
        if (castMember.name) {
            setFormData(prev => ({ ...prev, cast: [...prev.cast, castMember] }));
            setCastMember({ name: '', imageUrl: '' });
        }
    };

    const handleRemoveCast = (index: number) => {
        setFormData(prev => ({ ...prev, cast: prev.cast.filter((_, i) => i !== index) }));
    };

    const handleAddShowtime = () => {
        if (Object.values(newShowtime).every(val => typeof val === 'string' && val.trim() !== '')) {
            setFormData(prev => ({...prev, showtimes: [...prev.showtimes, newShowtime]}));
            setNewShowtime(initialShowtimeState);
        } else {
            alert('Please fill all showtime fields.');
        }
    };
    
    const handleRemoveShowtime = (index: number) => {
         setFormData(prev => ({ ...prev, showtimes: prev.showtimes.filter((_, i) => i !== index) }));
    };
    
    const handleAddTrailer = () => {
        if (newTrailer.language && newTrailer.url) {
            setFormData(prev => ({ ...prev, trailers: [...prev.trailers, newTrailer] }));
            setNewTrailer({ language: '', url: '' });
        }
    };

    const handleRemoveTrailer = (index: number) => {
        setFormData(prev => ({ ...prev, trailers: prev.trailers.filter((_, i) => i !== index) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const movieToSave: Omit<Movie, 'id'> = {
                ...formData,
                rating: parseFloat(formData.rating),
                duration: parseInt(formData.duration, 10),
                languages: formData.languages.split(',').map(lang => lang.trim()).filter(Boolean),
                imageUrl: formData.imageUrl || `https://picsum.photos/400/600?random=${Date.now()}`,
            };
            await onSave(movieToSave);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6 max-h-[80vh] overflow-y-auto p-1">
            {error && <p className="text-red-500 text-center mb-4 text-sm bg-red-500/10 p-2 rounded">{error}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" name="title" placeholder="Title" value={formData.title} onChange={handleChange} className={inputStyle} required />
                <input type="text" name="genre" placeholder="Genre" value={formData.genre} onChange={handleChange} className={inputStyle} required />
                <input type="number" name="rating" placeholder="Rating (0.0-5.0)" value={formData.rating} onChange={handleChange} step="0.1" min="0" max="5" className={inputStyle} required />
                <input type="number" name="duration" placeholder="Duration (minutes)" value={formData.duration} onChange={handleChange} className={inputStyle} required />
                <input type="date" name="releaseDate" placeholder="Release Date" value={formData.releaseDate} onChange={handleChange} className={inputStyle} required />
                <textarea name="synopsis" placeholder="Synopsis" value={formData.synopsis} onChange={handleChange} rows={3} className={`${inputStyle} md:col-span-2`} required />
                <input type="text" name="imageUrl" placeholder="Image URL (optional)" value={formData.imageUrl} onChange={handleChange} className={`${inputStyle} md:col-span-2`} />
                <input type="text" name="languages" placeholder="Languages (comma-separated)" value={formData.languages} onChange={handleChange} className={`${inputStyle} md:col-span-2`} required />
                <label className="flex items-center space-x-3 p-3 bg-gray-100 dark:bg-brand-gray rounded-lg cursor-pointer md:col-span-2">
                    <input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={(e) => setFormData(prev => ({ ...prev, isFeatured: e.target.checked }))} className="h-5 w-5 rounded text-brand-red bg-gray-200 dark:bg-brand-dark border-gray-400 dark:border-gray-500 focus:ring-brand-red" />
                    <span className="font-semibold">Feature on Homepage Carousel</span>
                </label>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-lg mb-2">Trailers</h3>
                <div className="flex gap-2 mb-2">
                    <input type="text" placeholder="Language (e.g., English)" value={newTrailer.language} onChange={(e) => setNewTrailer({ ...newTrailer, language: e.target.value })} className={`${smallInputStyle} flex-grow`} />
                    <input type="text" placeholder="Trailer URL (e.g., YouTube link)" value={newTrailer.url} onChange={(e) => setNewTrailer({ ...newTrailer, url: e.target.value })} className={`${smallInputStyle} flex-grow`} />
                    <Button type="button" onClick={handleAddTrailer} variant="secondary">Add</Button>
                </div>
                <ul className="space-y-1 text-sm">
                    {formData.trailers.map((t, i) => <li key={i} className="flex justify-between items-center bg-white dark:bg-brand-dark p-1.5 rounded"><span><strong>{t.language}:</strong> <span className="text-gray-500 dark:text-gray-400 truncate">{t.url}</span></span><button type="button" onClick={() => handleRemoveTrailer(i)} className="text-red-500 text-xs flex-shrink-0 ml-2">Remove</button></li>)}
                </ul>
            </div>

            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-lg mb-2">Cast</h3>
                <div className="flex gap-2 mb-2">
                    <input type="text" placeholder="Actor Name" value={castMember.name} onChange={(e) => setCastMember({ ...castMember, name: e.target.value })} className={`${smallInputStyle} flex-grow`} />
                    <input type="text" placeholder="Actor Image URL" value={castMember.imageUrl} onChange={(e) => setCastMember({ ...castMember, imageUrl: e.target.value })} className={`${smallInputStyle} flex-grow`} />
                    <Button type="button" onClick={handleAddCast} variant="secondary">Add</Button>
                </div>
                <ul className="space-y-1 text-sm">
                    {formData.cast.map((c, i) => <li key={i} className="flex justify-between items-center bg-white dark:bg-brand-dark p-1.5 rounded"><span>{c.name}</span><button type="button" onClick={() => handleRemoveCast(i)} className="text-red-500 text-xs">Remove</button></li>)}
                </ul>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-lg mb-2">Showtimes</h3>
                <div className="bg-gray-100 dark:bg-brand-dark p-3 rounded-lg space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <select value={newShowtime.theatreName} onChange={(e) => setNewShowtime({...newShowtime, theatreName: e.target.value, screenName: ''})} className={smallInputStyle}>
                            <option value="">Select Theatre</option>
                            {theatres.map(t => <option key={t.id} value={t.name}>{t.name}</option>)}
                        </select>
                        <select value={newShowtime.screenName} onChange={(e) => setNewShowtime({...newShowtime, screenName: e.target.value})} className={smallInputStyle} disabled={!selectedTheatreForShowtime}>
                            <option value="">Select Screen</option>
                            {selectedTheatreForShowtime?.screens.map(s => <option key={s.name} value={s.name}>{s.name} ({s.screenType})</option>)}
                        </select>
                         <select value={newShowtime.language} onChange={(e) => setNewShowtime({...newShowtime, language: e.target.value})} className={smallInputStyle} disabled={!formData.languages}>
                            <option value="">Select Language</option>
                            {formData.languages.split(',').map(l => l.trim()).filter(Boolean).map(lang => <option key={lang} value={lang}>{lang}</option>)}
                        </select>
                        <input type="date" value={newShowtime.date} onChange={(e) => setNewShowtime({...newShowtime, date: e.target.value})} className={smallInputStyle} />
                        <input type="time" value={newShowtime.time} onChange={(e) => setNewShowtime({...newShowtime, time: e.target.value})} className={smallInputStyle} />
                    </div>
                    <Button type="button" onClick={handleAddShowtime} variant="secondary" className="w-full">Add Showtime</Button>
                </div>
                 <ul className="space-y-1 text-sm max-h-40 overflow-y-auto mt-2">
                    {formData.showtimes.map((s, i) => (
                        <li key={i} className="flex justify-between items-center bg-white dark:bg-brand-dark p-1.5 rounded text-xs">
                            <span><strong>{s.theatreName}</strong> ({s.screenName}) - {s.date} @ {s.time} [{s.language}]</span>
                            <button type="button" onClick={() => handleRemoveShowtime(i)} className="text-red-500">Remove</button>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Spinner size="sm" /> : 'Save Movie'}
                </Button>
            </div>
        </form>
    );
};

const initialTheatreState: Omit<Theatre, 'id'> = { name: '', location: '', city: '', screens: [] };

interface TheatreFormProps {
    theatre?: Theatre | null;
    onSave: (theatre: Omit<Theatre, 'id'>) => Promise<void>;
    onCancel: () => void;
}

const TheatreForm: React.FC<TheatreFormProps> = ({ theatre, onSave, onCancel }) => {
    const [formData, setFormData] = useState(initialTheatreState);
    const [screen, setScreen] = useState<Screen>({ name: '', seats: 0, screenType: '' });
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const inputStyle = "w-full bg-white dark:bg-brand-dark text-brand-dark dark:text-white p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red";
    const smallInputStyle = "w-full bg-white dark:bg-brand-gray text-brand-dark dark:text-white p-2 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-1 focus:ring-brand-red";


    React.useEffect(() => {
        if (theatre) setFormData(theatre);
        else setFormData(initialTheatreState);
    }, [theatre]);

    const handleAddScreen = () => {
        if (screen.name && screen.seats > 0 && screen.screenType) {
            setFormData(prev => ({ ...prev, screens: [...prev.screens, screen] }));
            setScreen({ name: '', seats: 0, screenType: '' });
        }
    };
    
    const handleRemoveScreen = (index: number) => {
        setFormData(prev => ({ ...prev, screens: prev.screens.filter((_, i) => i !== index) }));
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await onSave(formData);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && <p className="text-red-500 text-center mb-4 text-sm bg-red-500/10 p-2 rounded">{error}</p>}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input type="text" placeholder="Theatre Name" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={inputStyle} required/>
                <input type="text" placeholder="City" value={formData.city} onChange={e => setFormData({...formData, city: e.target.value})} className={inputStyle} required/>
                <input type="text" placeholder="Location/Address" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className={`${inputStyle} md:col-span-2`} required/>
            </div>
            
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <h3 className="font-semibold text-lg mb-2">Screens</h3>
                 <div className="bg-gray-100 dark:bg-brand-dark p-3 rounded-lg space-y-3">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                        <input type="text" placeholder="Screen Name" value={screen.name} onChange={e => setScreen({...screen, name: e.target.value})} className={smallInputStyle}/>
                        <input type="number" placeholder="Seats" value={screen.seats || ''} onChange={e => setScreen({...screen, seats: parseInt(e.target.value, 10) || 0})} className={smallInputStyle}/>
                        <input type="text" placeholder="Screen Type (e.g., IMAX, 4K)" value={screen.screenType} onChange={e => setScreen({...screen, screenType: e.target.value})} className={smallInputStyle}/>
                    </div>
                    <Button type="button" onClick={handleAddScreen} variant="secondary" className="w-full">Add Screen</Button>
                </div>
                <ul className="space-y-1 text-sm mt-2">
                    {formData.screens.map((s, i) => <li key={i} className="flex justify-between items-center bg-white dark:bg-brand-dark p-1.5 rounded"><span><strong>{s.name}</strong> ({s.screenType}) - {s.seats} seats</span><button type="button" onClick={() => handleRemoveScreen(i)} className="text-red-500 text-xs">Remove</button></li>)}
                </ul>
            </div>

            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Spinner size="sm" /> : 'Save Theatre'}
                </Button>
            </div>
        </form>
    );
};

const initialPromotionState: Omit<Promotion, 'id' | 'discountValue'> & { discountValue: string } = {
    code: '',
    description: '',
    discountType: 'percentage',
    discountValue: '',
    isActive: true,
};

interface PromotionFormProps {
    promotion?: Promotion | null;
    onSave: (promotion: Omit<Promotion, 'id'>) => Promise<void>;
    onCancel: () => void;
}

const PromotionForm: React.FC<PromotionFormProps> = ({ promotion, onSave, onCancel }) => {
    const [formData, setFormData] = useState(initialPromotionState);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');
    
    const inputStyle = "w-full bg-white dark:bg-brand-dark text-brand-dark dark:text-white p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red";

    useEffect(() => {
        if (promotion) {
            setFormData({ ...promotion, discountValue: String(promotion.discountValue) });
        } else {
            setFormData(initialPromotionState);
        }
    }, [promotion]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            const promoToSave: Omit<Promotion, 'id'> = {
                ...formData,
                discountValue: parseFloat(formData.discountValue),
                code: formData.code.toUpperCase().trim(),
            };
            await onSave(promoToSave);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && <p className="text-red-500 text-center mb-4 text-sm bg-red-500/10 p-2 rounded">{error}</p>}
            <input type="text" name="code" placeholder="Promo Code (e.g., SAVE20)" value={formData.code} onChange={handleChange} className={inputStyle} required />
            <textarea name="description" placeholder="Description" value={formData.description} onChange={handleChange} rows={2} className={inputStyle} required />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select name="discountType" value={formData.discountType} onChange={handleChange} className={inputStyle}>
                    <option value="percentage">Percentage (%)</option>
                    <option value="fixed">Fixed Amount (₹)</option>
                </select>
                <input type="number" name="discountValue" placeholder="Discount Value" value={formData.discountValue} onChange={handleChange} className={inputStyle} required />
            </div>
            <label className="flex items-center space-x-3 p-3 bg-gray-100 dark:bg-brand-dark rounded-lg cursor-pointer">
                <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-5 w-5 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red" />
                <span className="font-semibold">Activate this promotion</span>
            </label>
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Spinner size="sm" /> : 'Save Promotion'}
                </Button>
            </div>
        </form>
    );
};

const initialAnnouncementState: Omit<Announcement, 'id' | 'createdAt'> = {
    message: '',
    type: 'info',
    isActive: true,
    link: '',
};

interface AnnouncementFormProps {
    announcement?: Announcement | null;
    onSave: (announcement: Omit<Announcement, 'id' | 'createdAt'>) => Promise<void>;
    onCancel: () => void;
}

const AnnouncementForm: React.FC<AnnouncementFormProps> = ({ announcement, onSave, onCancel }) => {
    const [formData, setFormData] = useState(initialAnnouncementState);
    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState('');

    const inputStyle = "w-full bg-white dark:bg-brand-dark text-brand-dark dark:text-white p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red";

    useEffect(() => {
        if (announcement) {
            setFormData({
                message: announcement.message,
                type: announcement.type,
                isActive: announcement.isActive,
                link: announcement.link || '',
            });
        } else {
            setFormData(initialAnnouncementState);
        }
    }, [announcement]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        if (type === 'checkbox') {
            const { checked } = e.target as HTMLInputElement;
            setFormData(prev => ({ ...prev, [name]: checked }));
        } else {
            setFormData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError('');
        setIsLoading(true);
        try {
            await onSave(formData);
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <form onSubmit={handleSubmit} className="space-y-6">
            {error && <p className="text-red-500 text-center mb-4 text-sm bg-red-500/10 p-2 rounded">{error}</p>}
            <textarea name="message" placeholder="Announcement Message" value={formData.message} onChange={handleChange} rows={3} className={inputStyle} required />
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <select name="type" value={formData.type} onChange={handleChange} className={inputStyle}>
                    <option value="info">Info (Blue)</option>
                    <option value="success">Success (Green)</option>
                    <option value="warning">Warning (Red)</option>
                </select>
                <input type="text" name="link" placeholder="Optional Link (URL)" value={formData.link} onChange={handleChange} className={inputStyle} />
            </div>
            <label className="flex items-center space-x-3 p-3 bg-gray-100 dark:bg-brand-dark rounded-lg cursor-pointer">
                <input type="checkbox" name="isActive" checked={formData.isActive} onChange={handleChange} className="h-5 w-5 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red" />
                <span className="font-semibold">Activate this announcement</span>
            </label>
            <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <Button type="button" variant="secondary" onClick={onCancel} disabled={isLoading}>Cancel</Button>
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? <Spinner size="sm" /> : 'Save Announcement'}
                </Button>
            </div>
        </form>
    );
};

interface RequestListProps {
    requests: ManagerRequest[];
    title: string;
    showActions?: boolean;
    onApprove: (request: ManagerRequest) => void;
    onReject: (request: ManagerRequest) => void;
}

const RequestList: React.FC<RequestListProps> = ({ requests, title, showActions = false, onApprove, onReject }) => (
    <div className="mb-8">
        <h3 className="text-xl font-semibold mb-3 border-b border-gray-200 dark:border-gray-700 pb-2">{title} ({requests.length})</h3>
        {requests.length > 0 ? (
            <div className="space-y-3">
                {requests.map(req => (
                    <div key={req.id} className="bg-white dark:bg-brand-gray p-4 rounded-lg flex items-center justify-between">
                        <div>
                            <p><span className="font-bold">{req.userName}</span> ({req.userEmail})</p>
                            <p className="text-sm text-gray-500 dark:text-gray-400">Requested: <span className="font-semibold text-yellow-500 dark:text-yellow-400 capitalize">{req.requestedRole.replace('_', ' ')}</span></p>
                            <p className="text-xs text-gray-500">Date: {new Date(req.date).toLocaleString()}</p>
                        </div>
                        {showActions && (
                            <div className="flex gap-2">
                                <Button onClick={() => onApprove(req)} className="bg-green-600 hover:bg-green-500 text-xs py-1 px-3">Approve</Button>
                                <Button onClick={() => onReject(req)} className="bg-red-700 hover:bg-red-600 text-xs py-1 px-3">Reject</Button>
                            </div>
                        )}
                    </div>
                ))}
            </div>
        ) : <p className="text-gray-500 text-sm">No requests in this category.</p>}
    </div>
);

const StatCard: React.FC<{ title: string; value: string; icon: React.ReactNode }> = ({ title, value, icon }) => (
    <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg flex items-center gap-4">
        <div className="bg-red-500/20 dark:bg-red-900/40 text-brand-red p-4 rounded-full">
            {icon}
        </div>
        <div>
            <h3 className="text-gray-500 dark:text-gray-400 text-sm font-semibold uppercase">{title}</h3>
            <p className="text-3xl font-bold mt-1">{value}</p>
        </div>
    </div>
);

const TopItemsList: React.FC<{ title: string; items: { title: string; count: number }[]; unit: string }> = ({ title, items, unit }) => {
    const maxCount = Math.max(...items.map(i => i.count), 0);
    return (
        <div className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg">
            <h3 className="text-xl font-semibold mb-4">{title}</h3>
            <div className="space-y-4">
                {items.length > 0 ? items.map(item => (
                    <div key={item.title} className="group">
                        <div className="flex justify-between items-center text-sm mb-1">
                            <span className="font-semibold truncate pr-2">{item.title}</span>
                            <span className="text-gray-500 dark:text-gray-400">{item.count.toLocaleString()} {unit}</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-brand-dark rounded-full h-4">
                            <div
                                className="bg-brand-red h-4 rounded-full transition-all duration-500"
                                style={{ width: `${maxCount > 0 ? (item.count / maxCount) * 100 : 0}%`}}
                            ></div>
                        </div>
                    </div>
                )) : (
                    <p className="text-gray-500 text-sm text-center py-4">No data available.</p>
                )}
            </div>
        </div>
    );
};

const ChartBarIcon: React.FC = () => (
    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" viewBox="0 0 20 20" fill="currentColor">
      <path d="M2 11a1 1 0 011-1h2a1 1 0 011 1v5a1 1 0 01-1 1H3a1 1 0 01-1-1v-5zM8 7a1 1 0 011-1h2a1 1 0 011 1v9a1 1 0 01-1 1H9a1 1 0 01-1-1V7zM14 4a1 1 0 011-1h2a1 1 0 011 1v12a1 1 0 01-1 1h-2a1 1 0 01-1-1V4z" />
    </svg>
);

// New icons for the notification stepper
const PencilIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path d="M17.414 2.586a2 2 0 00-2.828 0L7 10.172V13h2.828l7.586-7.586a2 2 0 000-2.828z" />
        <path fillRule="evenodd" d="M2 6a2 2 0 012-2h4a1 1 0 010 2H4v10h10v-4a1 1 0 112 0v4a2 2 0 01-2 2H4a2 2 0 01-2-2V6z" clipRule="evenodd" />
    </svg>
);
const UserIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
    <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
    </svg>
);
const QuestionCircleIcon: React.FC<{ className?: string }> = ({ className = 'w-4 h-4' }) => (
     <svg xmlns="http://www.w3.org/2000/svg" className={className} viewBox="0 0 20 20" fill="currentColor">
        <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-8-3a1 1 0 00-.867.5 1 1 0 11-1.731-1A3 3 0 0113 8a3.001 3.001 0 01-2 2.83V11a1 1 0 11-2 0v-1a1 1 0 011-1 1 1 0 100-2zm0 8a1 1 0 100-2 1 1 0 000 2z" clipRule="evenodd" />
    </svg>
);

type AdminTab = 'analytics' | 'movies' | 'theatres' | 'upcoming' | 'users' | 'approvals' | 'promotions' | 'announcements' | 'notifications' | 'database';

const AdminView: React.FC = () => {
    const { hasRole, user: currentUser } = useAuth();
    const { 
        movies, addMovie, updateMovie, deleteMovie, 
        theatres, addTheatre, updateTheatre, deleteTheatre,
        managerRequests, updateManagerRequestStatus, seedDatabase,
        users, updateUserRoles,
        promotions, addPromotion, updatePromotion, deletePromotion,
        announcements, addAnnouncement, updateAnnouncement, deleteAnnouncement,
        analyticsData,
        bookings,
        restrictUser,
        deleteUserFromApp,
    } = useData();
    const [activeTab, setActiveTab] = useState<AdminTab>('analytics');
    
    const [editingMovie, setEditingMovie] = useState<Movie | null>(null);
    const [isAddMovieOpen, setIsAddMovieOpen] = useState(false);
    
    const [editingTheatre, setEditingTheatre] = useState<Theatre | null>(null);
    const [isAddTheatreOpen, setIsAddTheatreOpen] = useState(false);

    const [editingUser, setEditingUser] = useState<User | null>(null);
    const [editedRoles, setEditedRoles] = useState<UserRole[]>([]);
    
    const [editingPromotion, setEditingPromotion] = useState<Promotion | null>(null);
    const [isAddPromotionOpen, setIsAddPromotionOpen] = useState(false);

    const [editingAnnouncement, setEditingAnnouncement] = useState<Announcement | null>(null);
    const [isAddAnnouncementOpen, setIsAddAnnouncementOpen] = useState(false);

    // Push notification state
    const [notificationTitle, setNotificationTitle] = useState('Enjoy with Booking !..');
    const [notificationBody, setNotificationBody] = useState('');
    const [notificationIcon, setNotificationIcon] = useState('');
    const [notificationLink, setNotificationLink] = useState('');
    const [targetUser, setTargetUser] = useState('all');
    const [isSending, setIsSending] = useState(false);
    const [keyEvent, setKeyEvent] = useState('purchase');
    const [analyticsLabel, setAnalyticsLabel] = useState('');

    const [message, setMessage] = useState('');
    const [isSeeding, setIsSeeding] = useState(false);
    const [seedMessage, setSeedMessage] = useState('');

    const [actionUser, setActionUser] = useState<User | null>(null);
    const [actionType, setActionType] = useState<'restrict' | 'delete' | null>(null);
    const [actionReason, setActionReason] = useState('');
    const [isProcessingAction, setIsProcessingAction] = useState(false);

    useEffect(() => {
        if (editingUser) {
            setEditedRoles(editingUser.roles);
        }
    }, [editingUser]);

    const isDatabaseEmpty = useMemo(() => {
        return movies.length === 0 && theatres.length === 0 && managerRequests.length === 0;
    }, [movies, theatres, managerRequests]);
    
    const upcomingMovies = useMemo(() => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        return movies
            .filter(movie => new Date(movie.releaseDate) > today)
            .sort((a, b) => new Date(a.releaseDate).getTime() - new Date(b.releaseDate).getTime());
    }, [movies]);


    if (!hasRole('admin')) {
        return (
            <div className="text-center py-20">
                <h1 className="text-3xl font-bold text-red-500">Access Denied</h1>
                <p className="text-gray-400 mt-2">You do not have permission to view this page.</p>
            </div>
        );
    }
    
    const showMessage = (msg: string, isError: boolean = false) => {
        setMessage(msg);
        if (isError) console.error(msg);
        setTimeout(() => setMessage(''), 4000);
    };

    const handleSaveMovie = async (movieData: Omit<Movie, 'id'>) => {
        try {
            if (editingMovie) {
                await updateMovie(editingMovie.id, movieData);
                showMessage(`Movie "${movieData.title}" updated successfully!`);
                setEditingMovie(null);
            } else {
                await addMovie(movieData);
                showMessage(`Movie "${movieData.title}" added successfully!`);
                setIsAddMovieOpen(false);
            }
        } catch (error: any) {
            showMessage(error.message, true);
        }
    };
    
    const handleDeleteMovie = async (id: string, title: string) => {
        if (window.confirm(`Are you sure you want to delete "${title}"? This action cannot be undone.`)) {
            try {
                await deleteMovie(id);
                showMessage('Movie deleted successfully!');
            } catch (error: any) {
                showMessage(error.message, true);
            }
        }
    };

    const handleSaveTheatre = async (theatreData: Omit<Theatre, 'id'>) => {
        try {
            if (editingTheatre) {
                await updateTheatre(editingTheatre.id, theatreData);
                showMessage(`Theatre "${theatreData.name}" updated successfully!`);
                setEditingTheatre(null);
            } else {
                await addTheatre(theatreData);
                showMessage(`Theatre "${theatreData.name}" added successfully!`);
                setIsAddTheatreOpen(false);
            }
        } catch (error: any) {
            showMessage(error.message, true);
        }
    };

    const handleDeleteTheatre = async (id: string, name: string) => {
        if (window.confirm(`Are you sure you want to delete "${name}"? This action cannot be undone.`)) {
            try {
                await deleteTheatre(id);
                showMessage('Theatre deleted successfully!');
            } catch(error: any) {
                showMessage(error.message, true);
            }
        }
    };

    const handleRoleChange = (role: UserRole) => {
        setEditedRoles(prev => 
            prev.includes(role) 
            ? prev.filter(r => r !== role)
            : [...prev, role]
        );
    };

    const handleSaveUserRoles = async () => {
        if (!editingUser) return;
        try {
            const rolesToSave: UserRole[] = editedRoles.includes('user') ? editedRoles : ['user', ...editedRoles];
            await updateUserRoles(editingUser.id, rolesToSave);
            showMessage(`Roles for ${editingUser.name} updated successfully.`);
            setEditingUser(null);
        } catch (error: any) {
            showMessage(error.message, true);
        }
    };

    const handleApproveRequest = async (request: ManagerRequest) => {
        try {
            await updateManagerRequestStatus(request.id, 'approved');
            showMessage(`${request.userName} has been approved as a ${request.requestedRole.replace('_', ' ')}.`);
        } catch (error: any) {
            showMessage(error.message, true);
        }
    };

    const handleRejectRequest = async (request: ManagerRequest) => {
        try {
            await updateManagerRequestStatus(request.id, 'rejected');
            showMessage(`Request for ${request.userName} has been rejected.`);
        } catch (error: any) {
            showMessage(error.message, true);
        }
    };

    const handleSavePromotion = async (promotionData: Omit<Promotion, 'id'>) => {
        try {
            if (editingPromotion) {
                await updatePromotion(editingPromotion.id, promotionData);
                showMessage(`Promotion "${promotionData.code}" updated.`);
                setEditingPromotion(null);
            } else {
                await addPromotion(promotionData);
                showMessage(`Promotion "${promotionData.code}" created.`);
                setIsAddPromotionOpen(false);
            }
        } catch (error: any) {
            showMessage(error.message, true);
        }
    };

    const handleDeletePromotion = async (id: string, code: string) => {
        if (window.confirm(`Are you sure you want to delete promo code "${code}"?`)) {
            try {
                await deletePromotion(id);
                showMessage('Promotion deleted.');
            } catch (error: any) {
                showMessage(error.message, true);
            }
        }
    };
    
    const handleSaveAnnouncement = async (announcementData: Omit<Announcement, 'id' | 'createdAt'>) => {
        try {
            if (editingAnnouncement) {
                await updateAnnouncement(editingAnnouncement.id, announcementData);
                showMessage(`Announcement updated successfully!`);
                setEditingAnnouncement(null);
            } else {
                await addAnnouncement(announcementData);
                showMessage(`Announcement created successfully!`);
                setIsAddAnnouncementOpen(false);
            }
        } catch (error: any) {
            showMessage(error.message, true);
        }
    };

    const handleDeleteAnnouncement = async (id: string) => {
        if (window.confirm(`Are you sure you want to delete this announcement? This action cannot be undone.`)) {
            try {
                await deleteAnnouncement(id);
                showMessage('Announcement deleted successfully!');
            } catch (error: any) {
                showMessage(error.message, true);
            }
        }
    };

    const handleSeedDatabase = async () => {
        if (!window.confirm("Are you sure you want to seed the database? This will add sample data and should only be done on an empty database to avoid duplicates.")) {
            return;
        }

        setIsSeeding(true);
        setSeedMessage('');
        try {
            await seedDatabase();
            setSeedMessage("Database successfully seeded with sample data!");
        } catch (error: any) {
            setSeedMessage(`Error: ${error.message}`);
        } finally {
            setIsSeeding(false);
        }
    };

    const openActionModal = (user: User, type: 'restrict' | 'delete') => {
        setActionUser(user);
        setActionType(type);
        setActionReason('');
        setIsProcessingAction(false);
    };

    const closeActionModal = () => {
        setActionUser(null);
        setActionType(null);
    };

    const handleConfirmAction = async () => {
        if (!actionUser || !actionType || !actionReason.trim()) {
            showMessage("Please provide a reason.", true);
            return;
        }

        setIsProcessingAction(true);
        try {
            if (actionType === 'restrict') {
                await restrictUser(actionUser.id, actionReason);
                showMessage(`${actionUser.name} has been restricted.`);
            } else if (actionType === 'delete') {
                await deleteUserFromApp(actionUser.id, actionReason);
                showMessage(`${actionUser.name} has been deleted from the app.`);
            }
            closeActionModal();
        } catch (error: any) {
            showMessage(error.message, true);
        } finally {
            setIsProcessingAction(false);
        }
    };

    const handleSendPushNotification = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!notificationTitle || !notificationBody) {
            showMessage('Title and Body are required.', true);
            return;
        }
        setIsSending(true);
        try {
            const permission = await Notification.requestPermission();
            if (permission === 'granted') {
                 const currentRegistration = await navigator.serviceWorker.getRegistration();
                if (currentRegistration) {
                     currentRegistration.showNotification(notificationTitle, {
                        body: notificationBody,
                        icon: notificationIcon || '/favicon.svg',
                        data: { url: notificationLink || window.location.origin }
                    });
                     showMessage('Push notification sent successfully (simulated)!');
                } else {
                    throw new Error('Service worker not registered.');
                }
            } else {
                throw new Error('Notification permission was not granted.');
            }
        } catch (error: any) {
            showMessage(`Error sending notification: ${error.message}`, true);
        } finally {
            setIsSending(false);
        }
    };
    
    const { pending, approved, rejected } = useMemo(() => ({
        pending: managerRequests.filter(r => r.status === 'pending'),
        approved: managerRequests.filter(r => r.status === 'approved'),
        rejected: managerRequests.filter(r => r.status === 'rejected'),
    }), [managerRequests]);
    
    const renderAnalyticsTab = () => {
        if (!analyticsData) {
            return <div className="text-center py-10"><Spinner size="lg" /><p className="mt-2">Loading Analytics...</p></div>;
        }

        const { totalRevenue, totalBookings, totalUsers, revenueBreakdown, topMovies, topEvents, topRestaurants } = analyticsData;
        
        const { movies: movieBookings, events: eventBookings, restaurants: restaurantBookings } = bookings.reduce((acc, booking) => {
            if (booking.movieId) acc.movies++;
            if (booking.eventId) acc.events++;
            if (booking.restaurantId) acc.restaurants++;
            return acc;
        }, { movies: 0, events: 0, restaurants: 0 });

        return (
            <div className="space-y-8">
                {/* Global KPI Cards */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <StatCard title="Total Revenue" value={`₹${totalRevenue.toLocaleString()}`} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v.01" /></svg>} />
                    <StatCard title="Total Bookings" value={totalBookings.toLocaleString()} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" /></svg>} />
                    <StatCard title="Total Users" value={totalUsers.toLocaleString()} icon={<svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M15 21v-1a6 6 0 00-1.78-4.125" /></svg>} />
                </div>
                
                {/* Movies Analytics */}
                <section className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg">
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><ChartBarIcon /> Movies Analytics</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <StatCard title="Movies Revenue" value={`₹${revenueBreakdown.movies.toLocaleString()}`} icon={<ChartBarIcon />} />
                        <StatCard title="Movie Bookings" value={movieBookings.toLocaleString()} icon={<ChartBarIcon />} />
                        <div className="lg:col-span-3">
                            <TopItemsList title="Top 5 Movies (By Tickets Sold)" items={topMovies} unit="tickets" />
                        </div>
                    </div>
                </section>
                
                 {/* Events Analytics */}
                <section className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg">
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><ChartBarIcon /> Events Analytics</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <StatCard title="Events Revenue" value={`₹${revenueBreakdown.events.toLocaleString()}`} icon={<ChartBarIcon />} />
                        <StatCard title="Event Bookings" value={eventBookings.toLocaleString()} icon={<ChartBarIcon />} />
                        <div className="lg:col-span-3">
                             <TopItemsList title="Top 5 Events (By Tickets Sold)" items={topEvents} unit="tickets" />
                        </div>
                    </div>
                </section>

                {/* Restaurants Analytics */}
                <section className="bg-gray-100 dark:bg-brand-gray p-6 rounded-lg">
                    <h2 className="text-2xl font-bold mb-4 flex items-center gap-2"><ChartBarIcon /> Restaurants Analytics</h2>
                    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                        <StatCard title="Restaurants Revenue" value={`₹${revenueBreakdown.restaurants.toLocaleString()}`} icon={<ChartBarIcon />} />
                        <StatCard title="Table Reservations" value={restaurantBookings.toLocaleString()} icon={<ChartBarIcon />} />
                        <div className="lg:col-span-3">
                            <TopItemsList title="Top 5 Restaurants (By Bookings)" items={topRestaurants} unit="bookings" />
                        </div>
                    </div>
                </section>
            </div>
        );
    };

    const renderMoviesTab = () => (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">All Movies ({movies.length})</h2>
                <Button onClick={() => setIsAddMovieOpen(true)}>Add New Movie</Button>
            </div>
            <div className="bg-gray-100 dark:bg-brand-dark rounded-lg overflow-hidden">
                <div className="space-y-2 p-2">
                    {movies.map(movie => (
                        <div key={movie.id} className="flex items-center justify-between p-3 bg-white dark:bg-brand-gray rounded-md">
                             <div className="flex items-center gap-4">
                                <img src={movie.imageUrl} alt={movie.title} className="w-12 h-16 object-cover rounded"/>
                                <div>
                                    <p className="font-bold">{movie.title}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{movie.genre}</p>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={() => setEditingMovie(movie)} variant="secondary" className="text-xs py-1 px-3">Edit</Button>
                                <Button onClick={() => handleDeleteMovie(movie.id, movie.title)} className="text-xs py-1 px-3">Delete</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
    
    const renderUpcomingMoviesTab = () => (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">Upcoming Movies ({upcomingMovies.length})</h2>
                <Button onClick={() => setIsAddMovieOpen(true)}>Add Upcoming Movie</Button>
            </div>
            <div className="space-y-4">
                {upcomingMovies.length > 0 ? (
                    upcomingMovies.map(movie => (
                        <div key={movie.id} className="bg-white dark:bg-brand-gray p-4 rounded-lg shadow-md flex flex-col md:flex-row gap-6">
                            <img src={movie.imageUrl} alt={movie.title} className="w-full md:w-40 h-60 object-cover rounded-md flex-shrink-0" />
                            <div className="flex-grow flex flex-col">
                                <div>
                                    <span className="text-xs font-bold uppercase text-yellow-500 bg-yellow-500/10 px-2 py-1 rounded-full">UPCOMING</span>
                                    <h3 className="text-2xl font-bold mt-2">{movie.title}</h3>
                                    <p className="font-semibold text-brand-red">Release Date: {new Date(movie.releaseDate).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })}</p>
                                    
                                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                        <h4 className="font-semibold mb-2">Cast</h4>
                                        <p className="text-sm text-gray-600 dark:text-gray-400">
                                            {movie.cast.map(c => c.name).join(', ')}
                                        </p>
                                    </div>

                                    <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                        <h4 className="font-semibold mb-2">Scheduled Theatres & Screens</h4>
                                        {(() => {
                                            const theatreInfo = new Map<string, Set<string>>();
                                            movie.showtimes.forEach(show => {
                                                if (!theatreInfo.has(show.theatreName)) {
                                                    theatreInfo.set(show.theatreName, new Set());
                                                }
                                                theatreInfo.get(show.theatreName)!.add(show.screenName);
                                            });

                                            if (theatreInfo.size === 0) {
                                                return <p className="text-sm text-gray-500 italic">No showtimes scheduled yet.</p>;
                                            }

                                            return (
                                                <ul className="space-y-2 text-sm">
                                                    {Array.from(theatreInfo.entries()).map(([theatreName, screenNames]) => (
                                                        <li key={theatreName}>
                                                            <strong>{theatreName}:</strong>
                                                            <span className="text-gray-600 dark:text-gray-400 ml-2">
                                                                {Array.from(screenNames).join(', ')}
                                                            </span>
                                                        </li>
                                                    ))}
                                                </ul>
                                            );
                                        })()}
                                    </div>
                                </div>
                                <div className="mt-auto pt-4 flex gap-2 self-end">
                                    <Button onClick={() => setEditingMovie(movie)} variant="secondary" className="text-xs py-1 px-3">Edit</Button>
                                    <Button onClick={() => handleDeleteMovie(movie.id, movie.title)} className="text-xs py-1 px-3">Delete</Button>
                                </div>
                            </div>
                        </div>
                    ))
                ) : (
                    <div className="text-center py-10 bg-gray-100 dark:bg-brand-dark rounded-lg">
                        <p className="text-gray-500">No upcoming movies found.</p>
                    </div>
                )}
            </div>
        </div>
    );

    const renderTheatresTab = () => (
        <div>
             <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">All Theatres ({theatres.length})</h2>
                <Button onClick={() => setIsAddTheatreOpen(true)}>Add New Theatre</Button>
            </div>
            <div className="bg-gray-100 dark:bg-brand-dark rounded-lg overflow-hidden">
                 <div className="space-y-2 p-2">
                    {theatres.map(theatre => (
                        <div key={theatre.id} className="p-3 bg-white dark:bg-brand-gray rounded-md">
                           <div className="flex items-center justify-between">
                               <div>
                                    <p className="font-bold">{theatre.name}</p>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">{theatre.city} - {theatre.location}</p>
                                </div>
                                <div className="flex gap-2">
                                    <Button onClick={() => setEditingTheatre(theatre)} variant="secondary" className="text-xs py-1 px-3">Edit</Button>
                                    <Button onClick={() => handleDeleteTheatre(theatre.id, theatre.name)} className="text-xs py-1 px-3">Delete</Button>
                                </div>
                            </div>
                            <ul className="text-xs mt-2 space-y-1 pl-4 list-disc list-inside text-gray-600 dark:text-gray-300">
                                {theatre.screens.map(s => <li key={s.name}><strong>{s.name}</strong> ({s.screenType}) - {s.seats} seats</li>)}
                            </ul>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

     const renderUsersTab = () => (
        <div>
            <h2 className="text-2xl font-semibold mb-4">User Management ({users.length})</h2>
            <div className="bg-brand-gray rounded-lg overflow-hidden">
                <div className="space-y-2 p-2">
                    {users.map(user => (
                        <div key={user.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 bg-brand-dark rounded-md gap-4">
                            <div>
                                <p className="font-bold">{user.name} {currentUser?.id === user.id && <span className="text-xs text-yellow-400">(You)</span>}</p>
                                <p className="text-sm text-gray-400">{user.email}</p>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {user.roles.map(role => (
                                        <span key={role} className="text-xs font-semibold py-1 px-2.5 uppercase rounded-full text-white bg-red-500/80">
                                            {roleDisplayNameMap[role] || role}
                                        </span>
                                    ))}
                                </div>
                            </div>
                            <div className="flex-shrink-0 flex flex-wrap gap-2">
                                <Button 
                                    onClick={() => setEditingUser(user)} 
                                    variant="secondary" 
                                    className="text-xs py-2 px-4 !bg-slate-500 hover:!bg-slate-400 text-white"
                                    disabled={currentUser?.id === user.id}
                                >
                                    Edit Roles
                                </Button>
                                <Button
                                    onClick={() => openActionModal(user, 'restrict')}
                                    variant="secondary"
                                    className="text-xs py-2 px-4 !bg-yellow-600 hover:!bg-yellow-500 text-white"
                                    disabled={currentUser?.id === user.id}
                                >
                                    Restrict
                                </Button>
                                <Button
                                    onClick={() => openActionModal(user, 'delete')}
                                    className="text-xs py-2 px-4 !bg-red-500 hover:!bg-red-600"
                                    disabled={currentUser?.id === user.id}
                                >
                                    Delete
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );
    
    const renderApprovalsTab = () => (
        <div>
            <RequestList requests={pending} title="Pending Requests" showActions={true} onApprove={handleApproveRequest} onReject={handleRejectRequest} />
            <RequestList requests={approved} title="Approved Requests" onApprove={handleApproveRequest} onReject={handleRejectRequest} />
            <RequestList requests={rejected} title="Rejected Requests" onApprove={handleApproveRequest} onReject={handleRejectRequest} />
        </div>
    );

    const renderPromotionsTab = () => (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">Promotions ({promotions.length})</h2>
                <Button onClick={() => setIsAddPromotionOpen(true)}>Add New Promotion</Button>
            </div>
            <div className="bg-gray-100 dark:bg-brand-dark rounded-lg overflow-hidden">
                <div className="space-y-2 p-2">
                    {promotions.map(promo => (
                        <div key={promo.id} className="flex items-center justify-between p-3 bg-white dark:bg-brand-gray rounded-md">
                            <div>
                                <p className="font-bold text-lg text-yellow-600 dark:text-yellow-400">{promo.code}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-300">{promo.description}</p>
                                <div className="flex items-center gap-4 mt-1 text-xs">
                                    <span>Discount: <strong>{promo.discountValue}{promo.discountType === 'percentage' ? '%' : '₹'}</strong></span>
                                    <span className={`px-2 py-0.5 rounded-full ${promo.isActive ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' : 'bg-gray-200 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400'}`}>
                                        {promo.isActive ? 'Active' : 'Inactive'}
                                    </span>
                                </div>
                            </div>
                            <div className="flex gap-2">
                                <Button onClick={() => setEditingPromotion(promo)} variant="secondary" className="text-xs py-1 px-3">Edit</Button>
                                <Button onClick={() => handleDeletePromotion(promo.id, promo.code)} className="text-xs py-1 px-3">Delete</Button>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    );

    const renderAnnouncementsTab = () => (
        <div>
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-2xl font-semibold">Announcements ({announcements.length})</h2>
                <Button onClick={() => setIsAddAnnouncementOpen(true)}>Add New Announcement</Button>
            </div>
            <div className="bg-gray-100 dark:bg-brand-dark rounded-lg overflow-hidden">
                <div className="space-y-2 p-2">
                    {announcements.map(item => {
                        const typeColor = {
                            info: 'border-blue-500',
                            success: 'border-green-500',
                            warning: 'border-red-500',
                        }[item.type];
                        return (
                            <div key={item.id} className={`flex items-center justify-between p-3 bg-white dark:bg-brand-gray rounded-md border-l-4 ${typeColor}`}>
                                <div>
                                    <p className="font-bold">{item.message}</p>
                                    <div className="flex items-center gap-4 mt-1 text-xs">
                                        <span className={`px-2 py-0.5 rounded-full ${item.isActive ? 'bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300' : 'bg-gray-200 text-gray-700 dark:bg-gray-500/20 dark:text-gray-400'}`}>
                                            {item.isActive ? 'Active' : 'Inactive'}
                                        </span>
                                        <span className="text-gray-500 dark:text-gray-400">Created: {new Date(item.createdAt).toLocaleDateString()}</span>
                                        {item.link && <a href={item.link} target="_blank" rel="noopener noreferrer" className="text-blue-500 dark:text-blue-400 hover:underline">Link</a>}
                                    </div>
                                </div>
                                <div className="flex gap-2">
                                    <Button onClick={() => setEditingAnnouncement(item)} variant="secondary" className="text-xs py-1 px-3">Edit</Button>
                                    <Button onClick={() => handleDeleteAnnouncement(item.id)} className="text-xs py-1 px-3">Delete</Button>
                                </div>
                            </div>
                        );
                    })}
                </div>
            </div>
        </div>
    );

    const renderPushNotificationsTab = () => {
        const inputStyle = "w-full bg-brand-gray text-white p-3 rounded-lg border border-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500";
        const StepIcon: React.FC<{ number: number, isComplete: boolean, isActive?: boolean }> = ({ number, isComplete, isActive }) => (
            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-lg ${isActive ? 'bg-blue-500 text-white' : isComplete ? 'bg-gray-700 text-gray-300' : 'bg-gray-800 text-gray-500 border-2 border-gray-700'}`}>
                {isComplete && !isActive ? <PencilIcon className="w-4 h-4" /> : number}
            </div>
        );
        const Step: React.FC<{ children: React.ReactNode, title: string, subtitle: string, step: number, isComplete: boolean, isActive?: boolean, isLast?: boolean }> = ({ children, title, subtitle, step, isComplete, isActive, isLast }) => (
            <div className="flex gap-4">
                <div className="flex flex-col items-center">
                    <StepIcon number={step} isComplete={isComplete} isActive={isActive} />
                    {!isLast && <div className="w-px flex-grow bg-gray-700 my-2"></div>}
                </div>
                <div className="flex-1 pb-10">
                    <h3 className="font-bold text-lg">{title}</h3>
                    <p className="text-sm text-gray-400 mb-4">{subtitle}</p>
                    {children}
                </div>
            </div>
        );

        return (
            <div className="space-y-6">
                <form onSubmit={handleSendPushNotification} className="max-w-xl mx-auto text-gray-300">
                    <Step title="Notification" subtitle={notificationTitle} step={1} isComplete={!!notificationTitle}>
                        <div className="space-y-4">
                             <input type="text" placeholder="Notification Title" value={notificationTitle} onChange={e => setNotificationTitle(e.target.value)} className={inputStyle} required />
                            <textarea placeholder="Notification Body" value={notificationBody} onChange={e => setNotificationBody(e.target.value)} rows={3} className={inputStyle} required />
                            <input type="text" placeholder="Icon URL (optional)" value={notificationIcon} onChange={e => setNotificationIcon(e.target.value)} className={inputStyle} />
                            <input type="text" placeholder="Link to open on click (optional)" value={notificationLink} onChange={e => setNotificationLink(e.target.value)} className={inputStyle} />
                        </div>
                    </Step>
                    <Step title="Target" subtitle={targetUser === 'all' ? 'All Users' : users.find(u => u.id === targetUser)?.email || ''} step={2} isComplete={!!targetUser}>
                         <select value={targetUser} onChange={e => setTargetUser(e.target.value)} className={inputStyle}>
                            <option value="all">All Users</option>
                            {users.map(u => <option key={u.id} value={u.id}>{u.name} ({u.email})</option>)}
                        </select>
                    </Step>
                     <Step title="Scheduling" subtitle="Send now" step={3} isComplete={true}><></></Step>
                     <Step title="Key events (optional)" subtitle="Track a conversion event" step={4} isComplete={false} isActive={true}>
                         <div className="space-y-6">
                            <div className="flex items-center gap-2 text-sm text-gray-400">
                                <span>Sent</span> <div className="h-4 w-px bg-gray-600"></div>
                                <span>Opened</span> <div className="h-4 w-px bg-gray-600"></div>
                                <div className="relative">
                                    <select value={keyEvent} onChange={e => setKeyEvent(e.target.value)} className="appearance-none bg-blue-500/20 text-blue-300 pl-8 pr-4 py-1.5 rounded-full border border-blue-500/50 text-sm focus:outline-none">
                                        <option value="purchase">purchase</option>
                                        <option value="booking">booking</option>
                                        <option value="signup">signup</option>
                                    </select>
                                    <UserIcon className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-blue-300 pointer-events-none" />
                                </div>
                                 <button type="button" className="text-gray-500 hover:text-white">&times;</button>
                            </div>
                            <div>
                                <label className="flex items-center gap-2 text-sm font-semibold mb-2">
                                    <span>Analytics Label</span>
                                    <QuestionCircleIcon className="text-gray-500" />
                                </label>
                                <input type="text" placeholder="Add an analytics label" value={analyticsLabel} onChange={e => setAnalyticsLabel(e.target.value)} className={`${inputStyle} text-sm`} />
                            </div>
                            <Button type="submit" className="!bg-blue-600 hover:!bg-blue-500" disabled={isSending}>
                                {isSending ? <Spinner size="sm" /> : 'Next'}
                            </Button>
                         </div>
                    </Step>
                     <Step title="Additional options (optional)" subtitle="Set Time to live, Sound, etc." step={5} isComplete={false} isLast={true}>
                        <></>
                    </Step>
                </form>
            </div>
        );
    };
    
    const renderDatabaseTab = () => (
        <div>
            <h2 className="text-2xl font-semibold mb-4">Database Seeding</h2>
            <div className="bg-gray-100 dark:bg-brand-dark p-6 rounded-lg">
                <p className="mb-4 text-gray-600 dark:text-gray-400">
                    This tool allows you to populate your Firestore database with the initial sample data for movies, theatres, events, and restaurants. This is useful for getting the application running quickly for the first time.
                </p>
                {!isDatabaseEmpty && (
                    <div className="bg-yellow-100 text-yellow-800 dark:bg-yellow-500/10 dark:text-yellow-300 p-3 rounded-md mb-4 text-sm">
                        <strong>Warning:</strong> Your database already contains data. Running the seeder may create duplicate entries. It is recommended to only run this on a fresh, empty database.
                    </div>
                )}
                <Button onClick={handleSeedDatabase} disabled={isSeeding}>
                    {isSeeding ? (
                        <span className="flex items-center justify-center">
                            <Spinner size="sm" />
                            <span className="ml-2">Seeding Database...</span>
                        </span>
                    ) : 'Seed Database with Sample Data'}
                </Button>
                {seedMessage && (
                    <p className={`mt-4 text-center ${seedMessage.startsWith('Error') ? 'text-red-500' : 'text-green-500'}`}>
                        {seedMessage}
                    </p>
                )}
            </div>
        </div>
    );

    return (
        <div className="max-w-6xl mx-auto">
            <h1 className="text-4xl font-bold mb-8">Admin Dashboard</h1>
            
            {message && <div className="bg-green-100 text-green-800 dark:bg-green-500/20 dark:text-green-300 p-3 rounded-lg mb-4 text-center">{message}</div>}

            <div className="flex border-b border-gray-300 dark:border-gray-700 mb-6 overflow-x-auto">
                <button onClick={() => setActiveTab('analytics')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'analytics' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Analytics</button>
                <button onClick={() => setActiveTab('movies')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'movies' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Manage Movies</button>
                <button onClick={() => setActiveTab('upcoming')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'upcoming' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Upcoming Movies</button>
                <button onClick={() => setActiveTab('theatres')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'theatres' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Manage Theatres</button>
                <button onClick={() => setActiveTab('users')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'users' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Manage Users</button>
                <button onClick={() => setActiveTab('approvals')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'approvals' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Manager Approvals</button>
                <button onClick={() => setActiveTab('promotions')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'promotions' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Promotions</button>
                <button onClick={() => setActiveTab('announcements')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'announcements' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Announcements</button>
                <button onClick={() => setActiveTab('notifications')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'notifications' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Push Notifications</button>
                <button onClick={() => setActiveTab('database')} className={`py-2 px-4 transition-colors duration-200 ${activeTab === 'database' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Database</button>
            </div>
            
            <div>
                {activeTab === 'analytics' && renderAnalyticsTab()}
                {activeTab === 'movies' && renderMoviesTab()}
                {activeTab === 'upcoming' && renderUpcomingMoviesTab()}
                {activeTab === 'theatres' && renderTheatresTab()}
                {activeTab === 'users' && renderUsersTab()}
                {activeTab === 'approvals' && renderApprovalsTab()}
                {activeTab === 'promotions' && renderPromotionsTab()}
                {activeTab === 'announcements' && renderAnnouncementsTab()}
                {activeTab === 'notifications' && renderPushNotificationsTab()}
                {activeTab === 'database' && renderDatabaseTab()}
            </div>

            <Modal isOpen={isAddMovieOpen} onClose={() => setIsAddMovieOpen(false)} title="Add New Movie" size="3xl">
                <MovieForm onSave={handleSaveMovie} onCancel={() => setIsAddMovieOpen(false)} theatres={theatres} />
            </Modal>
             <Modal isOpen={!!editingMovie} onClose={() => setEditingMovie(null)} title="Edit Movie" size="3xl">
                <MovieForm movie={editingMovie} onSave={handleSaveMovie} onCancel={() => setEditingMovie(null)} theatres={theatres} />
            </Modal>
            
            <Modal isOpen={isAddTheatreOpen} onClose={() => setIsAddTheatreOpen(false)} title="Add New Theatre" size="lg">
                <TheatreForm onSave={handleSaveTheatre} onCancel={() => setIsAddTheatreOpen(false)} />
            </Modal>
             <Modal isOpen={!!editingTheatre} onClose={() => setEditingTheatre(null)} title="Edit Theatre" size="lg">
                <TheatreForm theatre={editingTheatre} onSave={handleSaveTheatre} onCancel={() => setEditingTheatre(null)} />
            </Modal>
             <Modal isOpen={!!editingUser} onClose={() => setEditingUser(null)} title={`Edit Roles for ${editingUser?.name}`}>
                {editingUser && (
                    <div className="space-y-4">
                        <p className="text-gray-600 dark:text-gray-400">Select the roles for this user.</p>
                        <div className="space-y-2">
                            {allRoles.map(role => (
                                <label key={role} className="flex items-center space-x-3 p-3 bg-gray-100 dark:bg-brand-dark rounded-lg cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={editedRoles.includes(role)}
                                        onChange={() => handleRoleChange(role)}
                                        className="h-5 w-5 rounded text-brand-red bg-gray-200 dark:bg-brand-gray border-gray-400 dark:border-gray-500 focus:ring-brand-red"
                                    />
                                    <span className="font-semibold capitalize">{role.replace('_', ' ')}</span>
                                </label>
                            ))}
                        </div>
                         <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                            <Button variant="secondary" onClick={() => setEditingUser(null)}>Cancel</Button>
                            <Button onClick={handleSaveUserRoles}>Save Changes</Button>
                        </div>
                    </div>
                )}
            </Modal>
            <Modal isOpen={isAddPromotionOpen} onClose={() => setIsAddPromotionOpen(false)} title="Add New Promotion">
                <PromotionForm onSave={handleSavePromotion} onCancel={() => setIsAddPromotionOpen(false)} />
            </Modal>
            <Modal isOpen={!!editingPromotion} onClose={() => setEditingPromotion(null)} title="Edit Promotion">
                <PromotionForm promotion={editingPromotion} onSave={handleSavePromotion} onCancel={() => setEditingPromotion(null)} />
            </Modal>
            <Modal isOpen={isAddAnnouncementOpen} onClose={() => setIsAddAnnouncementOpen(false)} title="Add New Announcement">
                <AnnouncementForm onSave={handleSaveAnnouncement} onCancel={() => setIsAddAnnouncementOpen(false)} />
            </Modal>
            <Modal isOpen={!!editingAnnouncement} onClose={() => setEditingAnnouncement(null)} title="Edit Announcement">
                <AnnouncementForm announcement={editingAnnouncement} onSave={handleSaveAnnouncement} onCancel={() => setEditingAnnouncement(null)} />
            </Modal>
            <Modal
                isOpen={!!actionUser}
                onClose={closeActionModal}
                title={`${actionType === 'restrict' ? 'Restrict' : 'Delete'} User`}
            >
                {actionUser && (
                    <div className="space-y-4">
                        <p>
                            Are you sure you want to {actionType} <strong className="text-brand-red">{actionUser.name}</strong>?
                            {actionType === 'restrict' && ' This will revoke all special privileges, setting their role to "User".'}
                            {actionType === 'delete' && ' This will permanently delete their user document and all associated bookings. This action cannot be undone.'}
                        </p>
                        <textarea
                            value={actionReason}
                            onChange={e => setActionReason(e.target.value)}
                            rows={3}
                            placeholder={`Please provide a reason for this action. This will be sent to the user.`}
                            className="w-full bg-white dark:bg-brand-dark p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red"
                        />
                        <div className="flex justify-end gap-4">
                            <Button variant="secondary" onClick={closeActionModal} disabled={isProcessingAction}>Cancel</Button>
                            <Button
                                onClick={handleConfirmAction}
                                disabled={isProcessingAction || !actionReason.trim()}
                                className={actionType === 'delete' ? 'bg-red-700 hover:bg-red-600' : ''}
                            >
                                {isProcessingAction ? <Spinner size="sm" /> : `Confirm ${actionType}`}
                            </Button>
                        </div>
                    </div>
                )}
            </Modal>
        </div>
    );
};

export default AdminView;