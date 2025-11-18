import React, { useState, useEffect } from 'react';
import { useAuth } from '../../context/AuthContext';
import { useData } from '../../context/DataContext';
import Button from '../ui/Button';
import { Restaurant, Table, Offer, MenuCategory, MenuItem } from '../../types';
import Spinner from '../ui/Spinner';

type ManagerTab = 'list' | 'details';

const RestaurantManagerView: React.FC = () => {
    const { hasRole } = useAuth();
    const { restaurants, addRestaurant, updateRestaurant, deleteRestaurant } = useData();
    const [tab, setTab] = useState<ManagerTab>('list');
    const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);

    if (!hasRole('restaurant_manager')) {
        return (
            <div className="text-center py-20">
                <h1 className="text-3xl font-bold text-red-500">Access Denied</h1>
                <p className="text-gray-400 mt-2">You do not have permission to view this page.</p>
            </div>
        );
    }
    
    const handleEdit = (restaurant: Restaurant) => {
        setEditingRestaurant(restaurant);
        setTab('details');
    };

    const handleAddNew = () => {
        setEditingRestaurant(null);
        setTab('details');
    };
    
    const handleSave = async (restaurantData: Omit<Restaurant, 'id'>) => {
        if(editingRestaurant) {
            await updateRestaurant(editingRestaurant.id, restaurantData);
        } else {
            await addRestaurant(restaurantData);
        }
        setTab('list');
    };
    
    const handleDelete = (id: string, name: string) => {
        if (window.confirm(`Are you sure you want to delete ${name}?`)) {
            deleteRestaurant(id);
        }
    };
    

    return (
        <div className="max-w-4xl mx-auto">
            <h1 className="text-4xl font-bold mb-8">Restaurant Manager Panel</h1>
            <div className="flex border-b border-gray-300 dark:border-gray-700 mb-6">
                <button onClick={() => setTab('list')} className={`py-2 px-4 transition-colors duration-200 ${tab === 'list' ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>My Restaurants</button>
                <button onClick={handleAddNew} className={`py-2 px-4 transition-colors duration-200 ${tab === 'details' && !editingRestaurant ? 'border-b-2 border-brand-red text-brand-dark dark:text-white' : 'text-gray-500'}`}>Add New</button>
            </div>

            {tab === 'list' && (
                <div className="space-y-4">
                    {restaurants.map(r => (
                        <div key={r.id} className="bg-white dark:bg-brand-gray p-4 rounded-lg flex items-center justify-between">
                            <div>
                                <h3 className="text-xl font-bold">{r.name}</h3>
                                <p className="text-sm text-gray-500 dark:text-gray-400">{r.location}, {r.city}</p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="secondary" onClick={() => handleEdit(r)}>Edit</Button>
                                <Button onClick={() => handleDelete(r.id, r.name)}>Delete</Button>
                            </div>
                        </div>
                    ))}
                     {restaurants.length === 0 && <p className="text-center text-gray-500">You have not added any restaurants yet. Click 'Add New' to get started.</p>}
                </div>
            )}
            
            {tab === 'details' && (
                <RestaurantForm 
                    restaurant={editingRestaurant} 
                    onSave={handleSave} 
                    onCancel={() => setTab('list')} 
                />
            )}
        </div>
    );
};

// --- Form Component ---

const initialFormData = {
    name: '', cuisine: '', rating: '4.0', location: '', city: 'Hyderabad', imageUrls: '',
    priceForTwo: '1000', servesAlcohol: false, isPureVeg: false, allowsBooking: true, isFeatured: false,
};
const initialTimings = { weekday: '12:00 PM - 11:00 PM', weekend: '12:00 PM - 11:30 PM', notes: ''};

interface RestaurantFormProps {
    restaurant: Restaurant | null;
    onSave: (data: Omit<Restaurant, 'id'>) => Promise<any>;
    onCancel: () => void;
}

const RestaurantForm: React.FC<RestaurantFormProps> = ({ restaurant, onSave, onCancel }) => {
    const [formData, setFormData] = useState(initialFormData);
    const [timings, setTimings] = useState(initialTimings);
    const [menu, setMenu] = useState<MenuCategory[]>([]);
    const [tables, setTables] = useState<Table[]>([]);
    const [offers, setOffers] = useState<Offer[]>([]);
    const [tags, setTags] = useState<string[]>([]);
    
    // State for managing inputs
    const [newCategoryName, setNewCategoryName] = useState('');
    const [newItem, setNewItem] = useState({ name: '', description: '', price: '', imageUrl: '' });
    const [editingCategoryIndex, setEditingCategoryIndex] = useState<number | null>(null);
    const [newTable, setNewTable] = useState({ capacity: '' });
    const [newOffer, setNewOffer] = useState({ text: '', type: 'main' as 'main' | 'secondary' });
    const [newTag, setNewTag] = useState('');
    
    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState('');

    const inputStyle = "w-full bg-white dark:bg-brand-dark text-brand-dark dark:text-white p-3 rounded-lg border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-brand-red";
    const smallInputStyle = "w-full bg-white dark:bg-brand-dark text-brand-dark dark:text-white p-2 rounded-lg border border-gray-300 dark:border-gray-700";


    useEffect(() => {
        if (restaurant) {
            setFormData({
                name: restaurant.name, cuisine: restaurant.cuisine, rating: String(restaurant.rating),
                location: restaurant.location, city: restaurant.city, imageUrls: restaurant.imageUrls.join(', '),
                priceForTwo: String(restaurant.priceForTwo), servesAlcohol: restaurant.servesAlcohol,
                isPureVeg: restaurant.isPureVeg, allowsBooking: restaurant.allowsBooking,
                isFeatured: restaurant.isFeatured || false,
            });
            // Fix: Ensure timings object always has a 'notes' property by merging with defaults.
            setTimings(restaurant.timings ? { ...initialTimings, ...restaurant.timings } : initialTimings);
            setMenu(restaurant.menu || []);
            setTables(restaurant.tables || []);
            setOffers(restaurant.offers || []);
            setTags(restaurant.tags || []);
        } else {
            // Reset all state for new form
            setFormData(initialFormData);
            setTimings(initialTimings);
            setMenu([]);
            setTables([]);
            setOffers([]);
            setTags([]);
        }
    }, [restaurant]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
        const { name, value, type } = e.target;
        const isCheckbox = type === 'checkbox';
        setFormData(prev => ({ ...prev, [name]: isCheckbox ? (e.target as HTMLInputElement).checked : value }));
    };

    const handleAddCategory = () => {
        if (newCategoryName.trim()) {
            setMenu(prev => [...prev, { name: newCategoryName.trim(), items: [] }]);
            setNewCategoryName('');
        }
    };
    
    const handleAddItem = () => {
        if (editingCategoryIndex === null || !newItem.name || !newItem.price) return;
        const price = parseFloat(newItem.price);
        if (isNaN(price)) return;
        
        const updatedMenu = [...menu];
        updatedMenu[editingCategoryIndex].items.push({ ...newItem, price });
        setMenu(updatedMenu);
        setNewItem({ name: '', description: '', price: '', imageUrl: '' });
    };

    const addTable = () => {
        const capacity = parseInt(newTable.capacity);
        if (capacity > 0) {
            setTables(prev => [...prev, { id: `T${prev.length + 1}`, capacity }]);
            setNewTable({ capacity: '' });
        }
    };
    const removeTable = (id: string) => setTables(prev => prev.filter(t => t.id !== id));
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setMessage('');

        const restaurantData: Omit<Restaurant, 'id'> = {
            ...formData,
            rating: parseFloat(formData.rating),
            priceForTwo: parseInt(formData.priceForTwo, 10),
            imageUrls: formData.imageUrls.split(',').map(url => url.trim()).filter(Boolean),
            timings, menu, tables, offers, tags, lat: 0, lng: 0,
        };
        
        if (restaurantData.imageUrls.length === 0) {
            restaurantData.imageUrls.push(`https://picsum.photos/400/300?random=${Date.now()}`);
        }

        try {
            await onSave(restaurantData);
        } catch (error) {
            setMessage('Failed to save restaurant.');
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="bg-gray-100 dark:bg-brand-gray p-8 rounded-lg">
            <form onSubmit={handleSubmit} className="space-y-6">
                <h2 className="text-2xl font-semibold">{restaurant ? 'Edit Restaurant' : 'Add New Restaurant'}</h2>
                
                {/* Basic Details */}
                <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="font-semibold text-lg">Basic Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" name="name" placeholder="Name" value={formData.name} onChange={handleChange} className={inputStyle} required />
                        <input type="text" name="cuisine" placeholder="Cuisine" value={formData.cuisine} onChange={handleChange} className={inputStyle} required />
                        <input type="number" name="rating" placeholder="Rating" value={formData.rating} onChange={handleChange} step="0.1" min="0" max="5" className={inputStyle} required />
                        <input type="number" name="priceForTwo" placeholder="Price for two" value={formData.priceForTwo} onChange={handleChange} className={inputStyle} required />
                        <input type="text" name="location" placeholder="Location" value={formData.location} onChange={handleChange} className={inputStyle} required />
                        <input type="text" name="city" placeholder="City" value={formData.city} onChange={handleChange} className={inputStyle} required />
                    </div>
                    <textarea name="imageUrls" placeholder="Image URLs (comma-separated)" value={formData.imageUrls} onChange={handleChange} rows={2} className={inputStyle} />
                    <div className="flex flex-wrap gap-4">
                        <label className="flex items-center gap-2"><input type="checkbox" name="servesAlcohol" checked={formData.servesAlcohol} onChange={handleChange} /> Serves Alcohol</label>
                        <label className="flex items-center gap-2"><input type="checkbox" name="isPureVeg" checked={formData.isPureVeg} onChange={handleChange} /> Pure Veg</label>
                        <label className="flex items-center gap-2"><input type="checkbox" name="allowsBooking" checked={formData.allowsBooking} onChange={handleChange} /> Allow Table Booking</label>
                        <label className="flex items-center gap-2"><input type="checkbox" name="isFeatured" checked={formData.isFeatured} onChange={handleChange} /> Feature on Homepage</label>
                    </div>
                </div>

                {/* Timings */}
                <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="font-semibold text-lg">Timings</h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <input type="text" placeholder="Weekday Hours" value={timings.weekday} onChange={e => setTimings({...timings, weekday: e.target.value})} className={inputStyle} />
                        <input type="text" placeholder="Weekend Hours" value={timings.weekend} onChange={e => setTimings({...timings, weekend: e.target.value})} className={inputStyle} />
                    </div>
                    <input type="text" placeholder="Notes (optional)" value={timings.notes} onChange={e => setTimings({...timings, notes: e.target.value})} className={inputStyle} />
                </div>
                
                {/* Menu Management */}
                <div className="space-y-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <h3 className="font-semibold text-lg">Menu</h3>
                    <div className="flex gap-2">
                        <input type="text" placeholder="New Category Name" value={newCategoryName} onChange={e => setNewCategoryName(e.target.value)} className={smallInputStyle} />
                        <Button type="button" variant="secondary" onClick={handleAddCategory}>Add Category</Button>
                    </div>
                    <div className="space-y-4">
                        {menu.map((cat, catIndex) => (
                            <div key={catIndex} className="p-3 bg-white dark:bg-brand-dark rounded-lg">
                                <h4 className="font-bold mb-2">{cat.name}</h4>
                                <div className="space-y-2">
                                    {(cat.items || []).map((item, itemIndex) => <div key={itemIndex} className="text-sm">{item.name} - ₹{item.price}</div>)}
                                </div>
                                <div className="mt-2 pt-2 border-t border-gray-200 dark:border-gray-700">
                                    <button type="button" onClick={() => setEditingCategoryIndex(catIndex)} className="text-sm text-yellow-500 dark:text-yellow-400">Add Item to {cat.name}</button>
                                </div>
                            </div>
                        ))}
                    </div>
                    {editingCategoryIndex !== null && (
                        <div className="p-3 bg-gray-200 dark:bg-gray-800 rounded-lg space-y-2">
                             <h5 className="font-semibold">Add Item to "{menu[editingCategoryIndex].name}"</h5>
                             <input type="text" placeholder="Item Name" value={newItem.name} onChange={e => setNewItem({...newItem, name: e.target.value})} className={smallInputStyle} />
                             <input type="text" placeholder="Description" value={newItem.description} onChange={e => setNewItem({...newItem, description: e.target.value})} className={smallInputStyle} />
                             <input type="text" placeholder="Image URL" value={newItem.imageUrl} onChange={e => setNewItem({...newItem, imageUrl: e.target.value})} className={smallInputStyle} />
                             <input type="number" placeholder="Price" value={newItem.price} onChange={e => setNewItem({...newItem, price: e.target.value})} className={smallInputStyle} />
                             <div className="flex gap-2">
                                <Button type="button" variant="secondary" onClick={handleAddItem}>Add Item</Button>
                                <Button type="button" variant="secondary" onClick={() => setEditingCategoryIndex(null)}>Close</Button>
                            </div>
                        </div>
                    )}
                </div>

                {/* Table Management */}
                {formData.allowsBooking && (
                    <div className="p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                        <h3 className="font-semibold mb-2">Tables ({tables.length})</h3>
                        <div className="flex gap-2">
                            <input type="number" placeholder="Capacity" value={newTable.capacity} onChange={e => setNewTable({capacity: e.target.value})} className={smallInputStyle} />
                            <Button type="button" variant="secondary" onClick={addTable}>Add Table</Button>
                        </div>
                        <div className="flex flex-wrap gap-2 mt-2">
                            {tables.map(t => <div key={t.id} className="bg-white dark:bg-brand-dark p-2 rounded flex items-center gap-2">{t.id} (Seats: {t.capacity}) <button type="button" onClick={() => removeTable(t.id)} className="text-red-500 text-xs font-bold">X</button></div>)}
                        </div>
                    </div>
                )}

                <div className="flex justify-end gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                    <Button type="button" variant="secondary" onClick={onCancel}>Cancel</Button>
                    <Button type="submit" disabled={isLoading}>{isLoading ? <Spinner size="sm" /> : 'Save Restaurant'}</Button>
                </div>
            </form>
            {message && <p className="text-green-500 dark:text-green-400 mt-4 text-center">{message}</p>}
        </div>
    );
};


export default RestaurantManagerView;
