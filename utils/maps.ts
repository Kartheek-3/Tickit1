
// Fix: Add a global declaration for `window.google` to resolve TypeScript errors.
declare global {
  interface Window {
    google: any;
  }
}

export const loadGoogleMapsScript = (): Promise<void> => {
  return new Promise((resolve, reject) => {
    // Check if the script is already loaded successfully
    if (window.google && window.google.maps) {
      return resolve();
    }
    
    // Remove any existing maps scripts to avoid conflicts from previous load attempts
    const existingScripts = document.querySelectorAll('script[src*="maps.googleapis.com"]');
    existingScripts.forEach(s => s.remove());

    const script = document.createElement('script');
    const apiKey = process.env.API_KEY;
    if (!apiKey) {
      const errorMsg = "Google Maps API Key is missing.";
      console.error(errorMsg);
      return reject(new Error(errorMsg));
    }
    
    // Add the authentication failure callback to the script URL
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&auth_failure_callback=gm_authFailure`;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => {
        const errorMsg = 'Failed to load Google Maps script. Check network connection or script URL.';
        console.error(errorMsg);
        reject(new Error(errorMsg));
    };
    
    document.head.appendChild(script);
  });
};
