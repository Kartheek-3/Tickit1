
import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
// Fix: Changed default import of StarRating to a named import.
import { StarRating } from '../ui/StarRating';
import Button from '../ui/Button';
import { Review } from '../../types';
import Spinner from '../ui/Spinner';

interface ReviewFormProps {
    onSubmit: (review: Omit<Review, 'id' | 'author'>) => void;
}

const ReviewForm: React.FC<ReviewFormProps> = ({ onSubmit }) => {
    const { isAuthenticated, user } = useAuth();
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState('');
    const [error, setError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        if (rating === 0) {
            setError('Please select a rating.');
            return;
        }
        if (!comment.trim()) {
            setError('Please enter a comment.');
            return;
        }
        setError('');
        setIsLoading(true);

        // Simulate API call
        setTimeout(() => {
            onSubmit({ rating, comment });
            setRating(0);
            setComment('');
            setIsLoading(false);
        }, 1000);
    };

    if (!isAuthenticated) {
        return (
            <div className="bg-gray-100 dark:bg-brand-dark p-4 rounded-lg text-center mt-8">
                <p className="text-gray-500 dark:text-gray-400">Please log in to leave a review.</p>
            </div>
        );
    }

    return (
        <div className="bg-gray-100 dark:bg-brand-dark p-6 rounded-lg mt-8">
            <h3 className="text-2xl font-bold mb-4">Leave a Review</h3>
            <form onSubmit={handleSubmit}>
                <div className="mb-4">
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">Your Rating</label>
                    <StarRating rating={rating} onRatingChange={setRating} isInteractive={true} size="lg" />
                </div>
                <div className="mb-4">
                    <label className="block text-gray-700 dark:text-gray-300 font-semibold mb-2">Your Review</label>
                    <textarea
                        value={comment}
                        onChange={(e) => setComment(e.target.value)}
                        rows={4}
                        placeholder={`Share your thoughts, ${user?.name}...`}
                        className="w-full bg-white dark:bg-brand-gray p-3 rounded-lg border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-brand-red"
                    />
                </div>
                {error && <p className="text-red-500 text-sm mb-4">{error}</p>}
                <Button type="submit" disabled={isLoading}>
                    {isLoading ? (
                        <span className="flex items-center justify-center">
                            <Spinner size="sm" />
                            <span className="ml-2">Submitting...</span>
                        </span>
                    ) : 'Submit Review'}
                </Button>
            </form>
        </div>
    );
};

export default ReviewForm;