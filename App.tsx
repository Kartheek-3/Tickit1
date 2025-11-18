

import React, { useMemo, useState, useEffect } from 'react';
import { NavigationProvider, useNavigation } from './context/NavigationContext';
import { AuthProvider, useAuth } from './context/AuthContext';
import { DataProvider, useData } from './context/DataContext';
import { LocationProvider, useLocation } from './context/LocationContext';
import { ThemeProvider } from './context/ThemeContext';
import { NotificationProvider } from './context/NotificationContext';

import Header from './components/layout/Header';
import Footer from './components/layout/Footer';
import HomePage from './components/views/HomePage';
import MoviesView from './components/views/MoviesView';
import EventsView from './components/views/EventsView';
import DiningView from './components/views/DiningView';
import ProfileView from './components/views/ProfileView';
import AdminView from './components/views/AdminView';
import EventManagerView from './components/views/EventManagerView';
import RestaurantManagerView from './components/views/RestaurantManagerView';
import MovieDetailPage from './components/views/MovieDetailPage';
import EventDetailPage from './components/views/EventDetailPage';
import RestaurantDetailPage from './components/views/RestaurantDetailPage';
import AuthModal from './components/auth/AuthModal';
import LocationSelectionModal from './components/ui/LocationModal';
import Spinner from './components/ui/Spinner';
import Button from './components/ui/Button';
import FirebaseMessagingSetup from './components/FirebaseMessagingSetup';

const FirebaseInstructionsModal: React.FC = () => (
    <div className="fixed inset-0 bg-brand-dark text-white flex flex-col items-center justify-center p-8 text-center z-[100]">
        <svg xmlns="http://www.w3.org/2000/svg" className="h-16 w-16 text-yellow-400 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
        <h1 className="text-4xl font-bold text-red-500 mb-4">Action Required: Configure Firebase</h1>
        <p className="text-lg max-w-3xl mb-6">
            To enable authentication and the database, you must connect the app to a Firebase project.
        </p>
        <div className="bg-yellow-900/50 p-4 rounded-lg border border-yellow-500/50 text-left text-sm max-w-4xl w-full mb-6">
            <h3 className="text-lg font-bold text-yellow-300 mb-2">Troubleshooting Tip</h3>
            <p className="text-yellow-200">
                If you see an error in the console like <code className="bg-gray-700 p-1 rounded text-white">"Could not reach Cloud Firestore backend"</code>, it almost always means that the Firestore database hasn't been created for your project yet. Please make sure you have completed <strong className="text-white">Step 8</strong> below.
            </p>
        </div>
        <div className="bg-gray-800 p-6 rounded-lg text-left text-sm max-w-4xl w-full mb-6 shadow-lg text-gray-300">
            <h3 className="text-lg font-bold text-white mb-3">Follow these steps:</h3>
            <ol className="list-decimal list-inside space-y-2">
                <li>Go to the <a href="https://console.firebase.google.com/" target="_blank" rel="noopener noreferrer" className="text-blue-400 underline hover:text-blue-300">Firebase Console</a> and create a new project.</li>
                <li>Inside your project, click the Web icon (<code>&lt;/&gt;</code>) to add a new web app.</li>
                <li>Copy the `firebaseConfig` object that Firebase provides.</li>
                <li>Open <code className="bg-gray-700 p-1 rounded text-yellow-400">index.html</code> and paste your config object.</li>
                <li>Navigate to the "Authentication" &gt; "Sign-in method" tab.</li>
                <li>Enable the <strong className="text-yellow-400">Email/Password</strong> provider.</li>
                <li>Enable the <strong className="text-yellow-400">Google</strong> provider. Select a project support email and save.</li>
                <li className="bg-red-900/50 p-3 rounded-md border border-red-500/50">
                    <span className="font-bold text-red-400">[CRITICAL FOR GOOGLE SIGN-IN]</span> Navigate to the "Authentication" &gt; <strong className="text-yellow-400">"Settings"</strong> tab.
                    <br/>
                    Under the <strong className="text-yellow-400">"Authorized domains"</strong> section, click <strong className="text-white">"Add domain"</strong> and add the domain where you are running this app.
                    <br/>
                    <span className="text-gray-400 text-xs">(For example: <code className="bg-gray-700 p-1 rounded">localhost</code> if running locally, or the domain shown in your browser's address bar).</span>
                    <br/>
                    <span className="text-red-400">This step fixes the <code className="bg-gray-700 p-1 rounded">auth/unauthorized-domain</code> error.</span>
                </li>
                <li>Create a <strong className="text-yellow-400">Cloud Firestore</strong> database. Choose "Start in test mode" for now.</li>
                <li>
                    <span className="font-bold text-red-400">[IMPORTANT]</span> Go to the <strong className="text-yellow-400">"Rules"</strong> tab in Firestore and replace the existing rules with the following code to allow the app to read data:
                </li>
            </ol>
            <div className="bg-gray-900 p-4 rounded-md mt-4 font-mono text-xs">
                <span className="text-gray-500">// WARNING: Insecure rules, for development only.</span><br/>
                <span>rules_version = '2';</span><br/>
                <span>service cloud.firestore {'{'}</span><br/>
                {'\u00A0\u00A0'}<span>match /databases/{'{'}database{'}'}/documents {'{'}</span><br/>
                {'\u00A0\u00A0\u00A0\u00A0'}<span>match /{'{'}document=**{'}'} {'{'}</span><br/>
                {'\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'}<span>allow read, write: if true;</span><br/>
                {'\u00A0\u00A0\u00A0\u00A0'}{'}'}<br/>
                {'\u00A0\u00A0'}{'}'}<br/>
                {'}'}
            </div>
             <ol className="list-decimal list-inside space-y-2 mt-4" start={11}>
                <li>
                    <span className="font-bold text-red-400">[IMPORTANT]</span> Go to the <strong className="text-yellow-400">"Storage"</strong> section, then click the <strong className="text-yellow-400">"Rules"</strong> tab. Replace the existing rules with the following to allow file uploads:
                </li>
            </ol>
            <div className="bg-gray-900 p-4 rounded-md mt-4 font-mono text-xs">
                <span className="text-gray-500">// WARNING: Insecure rules, for development only.</span><br/>
                <span>rules_version = '2';</span><br/>
                <span>service firebase.storage {'{'}</span><br/>
                {'\u00A0\u00A0'}<span>match /b/{'{'}bucket{'}'}/o {'{'}</span><br/>
                {'\u00A0\u00A0\u00A0\u00A0'}<span>match /{'{'}allPaths=**{'}'} {'{'}</span><br/>
                {'\u00A0\u00A0\u00A0\u00A0\u00A0\u00A0'}<span>allow read, write: if true;</span><br/>
                {'\u00A0\u00A0\u00A0\u00A0'}{'}'}<br/>
                {'\u00A0\u00A0'}{'}'}<br/>
                {'}'}
            </div>
        </div>
        <p className="text-lg text-gray-400 mt-4">
            After completing all steps, please save your changes and <strong className="text-white">refresh this page</strong>.
        </p>
    </div>
);

const AnnouncementBanner: React.FC = () => {
    const { announcements } = useData();
    const [isVisible, setIsVisible] = useState(false);
    
    const activeAnnouncement = useMemo(() => {
        if (!announcements || announcements.length === 0) return null;
        // The list from context is already sorted by date descending
        return announcements.find(a => a.isActive) || null;
    }, [announcements]);

    useEffect(() => {
        if (activeAnnouncement) {
            const dismissedId = sessionStorage.getItem('dismissedAnnouncementId');
            if (dismissedId !== activeAnnouncement.id) {
                setIsVisible(true);
            }
        } else {
            setIsVisible(false);
        }
    }, [activeAnnouncement]);

    const handleDismiss = () => {
        if (activeAnnouncement) {
            sessionStorage.setItem('dismissedAnnouncementId', activeAnnouncement.id);
            setIsVisible(false);
        }
    };

    if (!isVisible || !activeAnnouncement) {
        return null;
    }

    const bannerStyles = {
        info: 'bg-blue-500 text-white',
        success: 'bg-green-500 text-white',
        warning: 'bg-red-500 text-white',
    };

    return (
        <div className={`w-full p-3 text-center text-sm font-semibold ${bannerStyles[activeAnnouncement.type]} relative`}>
            {activeAnnouncement.link ? (
                 <a href={activeAnnouncement.link} target="_blank" rel="noopener noreferrer" className="hover:underline">
                    {activeAnnouncement.message}
                </a>
            ) : (
                <span>{activeAnnouncement.message}</span>
            )}
            <button onClick={handleDismiss} className="absolute right-4 top-1/2 -translate-y-1/2 text-2xl font-light hover:opacity-75">&times;</button>
        </div>
    );
};


const PageRenderer: React.FC = () => {
    const { page, params, setPage } = useNavigation();
    const { movies, events, restaurants } = useData();
    const { isAuthModalOpen, closeAuthModal } = useAuth();
    const { isLocationSelectionOpen, closeLocationSelection } = useLocation();

    const renderPage = () => {
        // Detail page logic
        if (params?.selectedId) {
             if (page === 'movies') {
                const movie = movies.find(m => m.id === params.selectedId);
                if (movie) return <MovieDetailPage movie={movie} onBack={() => setPage('movies')} />;
             }
             if (page === 'events') {
                const event = events.find(e => e.id === params.selectedId);
                if (event) return <EventDetailPage event={event} onBack={() => setPage('events')} />;
             }
             if (page === 'dining') {
                const restaurant = restaurants.find(r => r.id === params.selectedId);
                if (restaurant) return <RestaurantDetailPage restaurant={restaurant} onBack={() => setPage('dining')} />;
             }
        }
        
        // Main page logic
        switch (page) {
            case 'home': return <HomePage />;
            case 'movies': return <MoviesView />;
            case 'events': return <EventsView />;
            case 'dining': return <DiningView />;
            case 'profile': return <ProfileView />;
            case 'admin': return <AdminView />;
            case 'eventManager': return <EventManagerView />;
            case 'restaurantManager': return <RestaurantManagerView />;
            default: return <HomePage />;
        }
    };

    return (
        <div className="min-h-screen flex flex-col font-sans">
            <Header />
            <AnnouncementBanner />
            <main className="container mx-auto px-4 py-8 flex-grow">
                <div key={page} className="animate-fade-in">
                    {renderPage()}
                </div>
            </main>
            <Footer />
            <AuthModal isOpen={isAuthModalOpen} onClose={closeAuthModal} />
            <LocationSelectionModal isOpen={isLocationSelectionOpen} onClose={closeLocationSelection} />
        </div>
    );
};

const AppContent: React.FC = () => {
    const { loading, dbError } = useData();

    if (loading) {
        return (
            <div className="fixed inset-0 bg-brand-dark flex flex-col items-center justify-center text-white z-[100]">
                <Spinner size="lg" />
                <p className="mt-4 text-lg animate-pulse">Loading Tickit...</p>
            </div>
        );
    }

    if (dbError) {
         return <FirebaseInstructionsModal />;
    }
    
    return (
        <>
            <PageRenderer />
        </>
    );
};

const App: React.FC = () => {
    const firebaseConfig = (window as any).process?.env?.firebaseConfig;
    const isFirebaseConfigMissing = !firebaseConfig || !firebaseConfig.apiKey || firebaseConfig.apiKey.startsWith("AIzaSy") === false;
    
    if (isFirebaseConfigMissing) {
        return <FirebaseInstructionsModal />;
    }
    
    return (
        <AuthProvider>
            <DataProvider>
                <NavigationProvider>
                    <LocationProvider>
                        <ThemeProvider>
                            <NotificationProvider>
                                <FirebaseMessagingSetup />
                                <AppContent />
                            </NotificationProvider>
                        </ThemeProvider>
                    </LocationProvider>
                </NavigationProvider>
            </DataProvider>
        </AuthProvider>
    );
};

export default App;