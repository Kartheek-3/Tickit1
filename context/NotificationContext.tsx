import React, { createContext, useState, useContext, ReactNode, useEffect, useCallback } from 'react';
import { getMessaging, getToken, onMessage, MessagePayload } from 'firebase/messaging';
import { app } from '../firebaseConfig';

interface NotificationContextType {
    permissionStatus: NotificationPermission;
    fcmToken: string | null;
    lastMessage: MessagePayload | null;
    error: string | null;
    requestPermissionAndToken: () => void;
}

const NotificationContext = createContext<NotificationContextType | undefined>(undefined);

// Helper to check for browser support at the start
const getInitialPermission = (): NotificationPermission => {
    if (typeof window === 'undefined' || !('Notification' in window) || !('serviceWorker' in navigator) || !('PushManager' in window)) {
        return 'denied'; // Treat lack of support as 'denied'
    }
    return Notification.permission;
};

export const NotificationProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
    const [permissionStatus, setPermissionStatus] = useState<NotificationPermission>(getInitialPermission);
    const [fcmToken, setFcmToken] = useState<string | null>(null);
    const [lastMessage, setLastMessage] = useState<MessagePayload | null>(null);
    const [error, setError] = useState<string | null>(() => {
         if (typeof window !== 'undefined' && !('Notification' in window)) {
            return "This browser does not support notifications.";
         }
         if (typeof window !== 'undefined' && !('serviceWorker' in navigator)) {
            return "This browser does not support service workers, required for notifications.";
         }
         return null;
    });

    // This effect runs whenever permissionStatus changes to 'granted'
    useEffect(() => {
        const setupMessaging = async () => {
            if (permissionStatus === 'granted') {
                try {
                    setError(null);
                    const messaging = getMessaging(app);
                    
                    // This is a public key for web push notifications, specific to your Firebase project.
                    // It can be found in the Firebase Console under Project settings > Cloud Messaging > Web configuration.
                    const vapidKey = 'BIcrCOhzRadRk0CjGB_9GGVWK8t-g68CsJ89FZJCpOjvsjN2PiiVl-S9CxcdFEazadPuZT2yKfutBKLIr_2tRVI';

                    // getToken handles the service worker registration internally.
                    const token = await getToken(messaging, { vapidKey });

                    if (token) {
                        setFcmToken(token);
                        console.log('FCM Token:', token);
                    } else {
                        setError('Failed to get FCM token. Ensure your service worker is correctly set up at the root of your public directory.');
                    }

                    // Set up the listener for foreground messages
                    onMessage(messaging, (payload) => {
                        console.log('Foreground message received.', payload);
                        setLastMessage(payload);
                        // The service worker will not show a notification for foreground messages.
                        // Show a native browser notification instead of a disruptive alert.
                        if (payload.notification) {
                            new Notification(payload.notification.title!, {
                                body: payload.notification.body,
                                icon: payload.notification.icon,
                            });
                        }
                    });

                } catch (err: any) {
                    console.error('An error occurred while setting up messaging.', err);
                    setError(`Error setting up notifications: ${err.message}. This could be due to an incorrect Firebase config, a problem with the service worker, or browser settings.`);
                }
            } else if (permissionStatus === 'denied') {
                 setError('Notification permission has been denied. Please enable it in your browser settings for this site to receive updates.');
            }
        };

        setupMessaging();
    }, [permissionStatus]);

    const requestPermissionAndToken = useCallback(async () => {
        if (!('Notification' in window)) {
            setError("This browser does not support notifications.");
            return;
        }
        
        try {
            const permission = await Notification.requestPermission();
            setPermissionStatus(permission); // The useEffect above will handle the result
        } catch (err: any) {
            console.error('Error requesting notification permission.', err);
            setError(`Error requesting permission: ${err.message}`);
        }
    }, []);

    const value = { permissionStatus, fcmToken, lastMessage, error, requestPermissionAndToken };

    return (
        <NotificationContext.Provider value={value}>
            {children}
        </NotificationContext.Provider>
    );
};

export const useNotifications = (): NotificationContextType => {
    const context = useContext(NotificationContext);
    if (!context) {
        throw new Error('useNotifications must be used within a NotificationProvider');
    }
    return context;
};