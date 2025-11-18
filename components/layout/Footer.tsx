
import React from 'react';

const Footer: React.FC = () => {
    return (
        <footer className="bg-gray-100 dark:bg-brand-gray mt-12 py-8">
            <div className="container mx-auto px-4 text-center text-gray-600 dark:text-gray-400">
                <div className="flex justify-center space-x-6 mb-4">
                    <a href="#" className="hover:text-brand-dark dark:hover:text-white">Terms and Conditions</a>
                    <a href="#" className="hover:text-brand-dark dark:hover:text-white">Privacy Policy</a>
                    <a href="#" className="hover:text-brand-dark dark:hover:text-white">Contact Us</a>
                </div>
                <p>&copy; {new Date().getFullYear()} Tickit. All Rights Reserved.</p>
                <p className="text-sm mt-2">A conceptual UI for demonstration purposes.</p>
            </div>
        </footer>
    );
};

export default Footer;
