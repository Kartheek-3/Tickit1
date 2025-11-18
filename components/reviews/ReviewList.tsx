
import React from 'react';
import { Review } from '../../types';
// Fix: Changed default import of StarRating to a named import.
import { StarRating } from '../ui/StarRating';

interface ReviewListProps {
    reviews: Review[];
}

const ReviewList: React.FC<ReviewListProps> = ({ reviews }) => {
    if (!reviews || reviews.length === 0) {
        return <p className="text-gray-500 dark:text-gray-400">No reviews yet. Be the first to leave one!</p>;
    }

    return (
        <div className="space-y-6">
            {reviews.map(review => (
                <div key={review.id} className="bg-gray-100 dark:bg-brand-dark p-4 rounded-lg">
                    <div className="flex items-center mb-2">
                        <div className="w-10 h-10 bg-brand-red rounded-full flex items-center justify-center font-bold text-lg mr-4 text-white">
                            {review.author.charAt(0)}
                        </div>
                        <div>
                            <p className="font-bold">{review.author}</p>
                            <StarRating rating={review.rating} />
                        </div>
                    </div>
                    <p className="text-gray-700 dark:text-gray-300 pl-14">{review.comment}</p>
                </div>
            ))}
        </div>
    );
};

export default ReviewList;