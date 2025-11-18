
import React from 'react';

interface CardProps {
    title: string;
    subtitle: string;
    imageUrl: string;
    onClick: () => void;
    rating?: number;
    extraAction?: React.ReactNode;
    badge?: React.ReactNode;
}

const Card: React.FC<CardProps> = ({ title, subtitle, imageUrl, onClick, rating, extraAction, badge }) => {
    return (
        <div 
            className="bg-white dark:bg-brand-gray rounded-lg overflow-hidden cursor-pointer transform hover:-translate-y-2 transition-all duration-300 shadow-lg hover:shadow-xl group border border-gray-200 dark:border-gray-800"
            onClick={onClick}
        >
            <div className="relative">
                <img src={imageUrl} alt={title} className="w-full h-96 object-cover" />
                 <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/20 to-transparent"></div>
                 {extraAction && <div className="absolute top-2 left-2 z-10">{extraAction}</div>}
                 {badge && <div className="absolute bottom-4 left-4 z-10">{badge}</div>}
                 {typeof rating === 'number' && (
                    <div className="absolute top-2 right-2 bg-yellow-500 text-black text-sm font-bold px-2 py-1 rounded-md flex items-center">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 mr-1" viewBox="0 0 20 20" fill="currentColor"><path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" /></svg>
                        {rating.toFixed(1)}
                    </div>
                )}
            </div>
            <div className="p-4">
                <h3 className="text-lg font-bold truncate group-hover:text-brand-red">{title}</h3>
                <p className="text-sm text-gray-600 dark:text-gray-400">{subtitle}</p>
            </div>
        </div>
    );
};

export default Card;