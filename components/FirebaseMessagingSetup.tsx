import React from 'react';
import { useNotifications } from '../context/NotificationContext';

/**
 * A headless component responsible for initializing Firebase Cloud Messaging setup
 * as soon as the app loads. It ensures that the logic inside NotificationContext's
 * useEffect runs, attempting to get a token if permission is already granted.
 */
const FirebaseMessagingSetup: React.FC = () => {
    // By calling useNotifications, we ensure the NotificationContext is initialized
    // and its setup effects are run when the app starts.
    useNotifications();

    return null; // This component does not render anything visible.
};

export default FirebaseMessagingSetup;
