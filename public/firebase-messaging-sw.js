// Scripts for Firebase
// These must be the "compat" versions to work with importScripts and the global firebase object.
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js');
importScripts('https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js');

console.log('[firebase-messaging-sw.js] Service worker starting...');

// It's crucial that this file is served from the root of your domain.

// This firebaseConfig object is copied from your index.html to ensure they match.
const firebaseConfig = {
   apiKey: "AIzaSyBD1tRcdrUH3jF-H20c_7MSSAaLYTidzMg",
   authDomain: "cineevent-5a275.firebaseapp.com",
   projectId: "cineevent-5a275",
   storageBucket: "cineevent-5a275.appspot.com",
   messagingSenderId: "304869094509",
   appId: "1:304869094509:web:c61faf07b2341e2b16fb64"
};

try {
    // Use the compat version of initializeApp
    firebase.initializeApp(firebaseConfig);
    console.log('[firebase-messaging-sw.js] Firebase app initialized successfully.');

    const messaging = firebase.messaging();
    console.log('[firebase-messaging-sw.js] Firebase Messaging initialized.');

    messaging.onBackgroundMessage((payload) => {
      console.log(
        "[firebase-messaging-sw.js] Received background message. Payload:",
        payload
      );
    
      const notificationTitle = payload.notification?.title || 'New Tickit Notification';
      const notificationOptions = {
        body: payload.notification?.body || 'You have a new message.',
        icon: payload.notification?.icon || "/favicon.svg",
        data: {
            // This sets the URL to open when the notification is clicked.
            url: payload.fcmOptions?.link || self.location.origin 
        }
      };
    
      console.log('[firebase-messaging-sw.js] Showing notification:', notificationTitle, notificationOptions);
      // Keep the service worker alive until the notification is shown.
      self.registration.showNotification(notificationTitle, notificationOptions);
    });
} catch (error) {
    console.error('[firebase-messaging-sw.js] Error during Firebase initialization:', error);
}


// Add a 'notificationclick' listener to handle what happens when a user clicks on the notification.
self.addEventListener('notificationclick', (event) => {
    console.log('[firebase-messaging-sw.js] Notification click Received. Data:', event.notification.data);

    // Close the notification.
    event.notification.close();

    const urlToOpen = event.notification.data.url || '/';
    console.log('[firebase-messaging-sw.js] Attempting to open or focus URL:', urlToOpen);

    // This looks for an existing window and focuses it. If no window is found, it opens a new one.
    event.waitUntil(
        clients.matchAll({
            type: "window",
            includeUncontrolled: true // Important for matching clients in all scopes
        }).then((clientList) => {
            // Find the most relevant client to focus
            let clientToFocus = null;
            for (const client of clientList) {
                const clientUrl = new URL(client.url);
                const targetUrl = new URL(urlToOpen, self.location.origin);
                if (clientUrl.origin === targetUrl.origin) {
                    clientToFocus = client;
                    if (client.focused) {
                        break; // Prefer an already focused client
                    }
                }
            }

            if (clientToFocus) {
                 console.log('[firebase-messaging-sw.js] Found existing client, focusing it.');
                 return clientToFocus.focus();
            }

            // If no window is found, open a new one.
            if (clients.openWindow) {
                console.log('[firebase-messaging-sw.js] No existing client found, opening new window.');
                return clients.openWindow(urlToOpen);
            }
        })
    );
});

self.addEventListener('install', (event) => {
  console.log('[firebase-messaging-sw.js] Service worker installed.');
});

self.addEventListener('activate', (event) => {
  console.log('[firebase-messaging-sw.js] Service worker activated.');
  // This claims all uncontrolled clients (e.g., tabs open before the SW was activated)
  return self.clients.claim();
});
