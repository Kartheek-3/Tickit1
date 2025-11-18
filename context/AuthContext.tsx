import React, { createContext, useState, useContext, ReactNode, useEffect } from 'react';
import { AuthContextType, User, UserRole, ManagerRequest } from '../types';
import Spinner from '../components/ui/Spinner';
import { auth, db } from '../firebaseConfig';
import { 
    onAuthStateChanged, 
    signInWithEmailAndPassword, 
    createUserWithEmailAndPassword, 
    signOut, 
    sendPasswordResetEmail,
    GoogleAuthProvider,
    signInWithPopup,
    User as FirebaseUser
} from 'firebase/auth';
import { doc, getDoc, setDoc, onSnapshot, Timestamp } from 'firebase/firestore';

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export const AuthProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<User | null>(null);
    const [isAuthModalOpen, setAuthModalOpen] = useState(false);
    const [loading, setLoading] = useState(true);

    const openAuthModal = () => setAuthModalOpen(true);
    const closeAuthModal = () => setAuthModalOpen(false);

    useEffect(() => {
        // Listen for authentication state changes
        const unsubscribe = onAuthStateChanged(auth, async (firebaseUser: FirebaseUser | null) => {
            if (firebaseUser) {
                const userDocRef = doc(db, 'users', firebaseUser.uid);
                
                // Ensure user document exists, creating it if it's a first-time Google sign-in
                try {
                    const docSnap = await getDoc(userDocRef);
                    if (!docSnap.exists()) {
                        await setDoc(userDocRef, {
                            name: firebaseUser.displayName || firebaseUser.email,
                            email: firebaseUser.email,
                            roles: ['user'],
                            favorites: [],
                            watchlist: [],
                            createdAt: Timestamp.now(),
                            authProvider: 'google',
                            notificationPreferences: { bookings: true, updates: true }, // Default opt-in
                        });
                    }
                } catch (error) {
                    console.error("Error ensuring user document exists:", error);
                    // If we can't read/write the user doc, something is wrong. Log out.
                    signOut(auth);
                    setLoading(false);
                    return;
                }

                // User is signed in, now listen for real-time updates to their Firestore document
                const unsubFromDoc = onSnapshot(userDocRef, (docSnap) => {
                    if (docSnap.exists()) {
                        const userData = docSnap.data();
                        setUser({
                            id: firebaseUser.uid,
                            email: firebaseUser.email || '',
                            name: userData.name,
                            roles: userData.roles || ['user'],
                            favorites: userData.favorites || [],
                            watchlist: userData.watchlist || [],
                            notificationPreferences: userData.notificationPreferences || { bookings: false, updates: false },
                            createdAt: userData.createdAt?.toDate ? userData.createdAt.toDate().toISOString() : undefined,
                            authProvider: userData.authProvider,
                        });
                    } else {
                        // This case is now a rare error, as we tried to create the doc above.
                        console.error("User document not found after sign-in. Logging out.");
                        signOut(auth);
                    }
                    setLoading(false);
                }, (error) => {
                    console.error("Error listening to user document:", error);
                    setLoading(false);
                });

                return () => unsubFromDoc(); // Cleanup the Firestore listener when auth state changes
            } else {
                // User is signed out
                setUser(null);
                setLoading(false);
            }
        });

        return () => unsubscribe(); // Cleanup the auth listener on unmount
    }, []);

    const login = async (email: string, password: string): Promise<void> => {
        await signInWithEmailAndPassword(auth, email, password);
        closeAuthModal();
    };

    const signInWithGoogle = async (): Promise<void> => {
        const provider = new GoogleAuthProvider();
        try {
            // Just perform the sign-in. The onAuthStateChanged listener will handle
            // creating the user document and setting the application state.
            await signInWithPopup(auth, provider);
            // Once sign-in is successful, close the modal.
            closeAuthModal();
        } catch (error) {
            // Re-throw the error to be handled by the UI component (e.g., AuthModal)
            // This is important for cases like the user closing the popup.
            console.error("Google Sign-In failed:", error);
            throw error;
        }
    };

    const signup = async (
        email: string,
        password: string,
        name: string,
        roles: UserRole[],
        addManagerRequest: (request: Omit<ManagerRequest, 'id' | 'date'>) => Promise<void>
    ): Promise<void> => {
        const userCredential = await createUserWithEmailAndPassword(auth, email, password);
        const newUser = userCredential.user;

        // Automatically grant 'admin' role if signing up with the specific admin email
        const initialRoles: UserRole[] = ['user'];
        if (email.toLowerCase() === 'admin@cinesphere.com') {
            initialRoles.push('admin');
        }

        // Create a document for the new user in Firestore
        const userDocRef = doc(db, 'users', newUser.uid);
        await setDoc(userDocRef, {
            name,
            email,
            roles: initialRoles,
            favorites: [],
            watchlist: [],
            createdAt: Timestamp.now(),
            authProvider: 'email',
            notificationPreferences: { bookings: true, updates: true }, // Default opt-in
        });
        
        // Handle manager role requests
        const requestedManagerRoles = roles.filter(r => r !== 'user' && r !== 'admin') as ('event_manager' | 'restaurant_manager')[];
        if (requestedManagerRoles.length > 0) {
            for (const role of requestedManagerRoles) {
                await addManagerRequest({
                    userId: newUser.uid,
                    userName: name,
                    userEmail: email,
                    requestedRole: role,
                    status: 'pending'
                });
            }
        }
        
        closeAuthModal();
    };
    
    const logout = async (): Promise<void> => {
        try {
            await signOut(auth);
            // Explicitly set user to null to ensure immediate UI update
            setUser(null);
        } catch (error) {
            console.error("Error signing out: ", error);
            // Still attempt to clear local state on error
            setUser(null);
        }
    };
    
    const sendPasswordReset = async (email: string): Promise<void> => {
        await sendPasswordResetEmail(auth, email);
    };

    const hasRole = (role: UserRole): boolean => {
        return !!user && user.roles.includes(role);
    };

    if (loading) {
        return <div className="fixed inset-0 bg-brand-dark flex items-center justify-center"><Spinner size="lg" /></div>;
    }

    const value: AuthContextType = {
        user,
        login,
        signInWithGoogle,
        logout,
        signup,
        sendPasswordReset,
        isAuthenticated: !!user,
        hasRole,
        isAuthModalOpen,
        openAuthModal,
        closeAuthModal,
    };

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = (): AuthContextType => {
    const context = useContext(AuthContext);
    if (context === undefined) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};