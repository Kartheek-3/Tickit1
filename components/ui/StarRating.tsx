import React, { useState } from 'react';

interface StarRatingProps {
    rating: number;
    onRatingChange?: (rating: number) => void;
    isInteractive?: boolean;
    size?: 'sm' | 'md' | 'lg';
}

const StarIcon: React.FC<{ 
    filled: boolean; 
    onHover?: () => void; 
    onLeave?: () => void; 
    onClick?: () => void; 
    sizeClass: string;
    isInteractive: boolean;
}> = ({ filled, onHover, onLeave, onClick, sizeClass, isInteractive }) => (
    <svg
        xmlns="http://www.w3.org/2000/svg"
        className={`${sizeClass} ${filled ? 'text-yellow-400' : 'text-gray-300 dark:text-gray-600'} ${isInteractive ? 'cursor-pointer' : ''} transition-colors duration-150`}
        viewBox="0 0 20 20"
        fill="currentColor"
        onMouseEnter={onHover}
        onMouseLeave={onLeave}
        onClick={onClick}
        aria-hidden="true"
    >
        <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
    </svg>
);

export const StarRating: React.FC<StarRatingProps> = ({ rating, onRatingChange, isInteractive = false, size = 'md' }) => {
    const [hoverRating, setHoverRating] = useState(0);

    const sizeClasses = {
        sm: 'h-4 w-4',
        md: 'h-5 w-5',
        lg: 'h-8 w-8',
    };
    const sizeClass = sizeClasses[size];

    return (
        <div className="flex items-center" role="img" aria-label={`${rating} out of 5 stars`}>
            {[1, 2, 3, 4, 5].map((star) => (
                <StarIcon
                    key={star}
                    filled={(hoverRating || rating) >= star}
                    onHover={isInteractive ? () => setHoverRating(star) : undefined}
                    onLeave={isInteractive ? () => setHoverRating(0) : undefined}
                    onClick={isInteractive ? () => onRatingChange?.(star) : undefined}
                    sizeClass={sizeClass}
                    isInteractive={isInteractive}
                />
            ))}
        </div>
    );
};
