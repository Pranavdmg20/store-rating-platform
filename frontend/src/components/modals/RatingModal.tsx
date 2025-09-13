import React, { useState, useEffect } from 'react';
import { Store, Rating } from '../../types';
import { ratingsAPI } from '../../services/api';
import { X, Star } from 'lucide-react';
import StarRating from '../StarRating';
import toast from 'react-hot-toast';

interface RatingModalProps {
  store: Store;
  onClose: () => void;
  onSave: () => void;
}

const RatingModal: React.FC<RatingModalProps> = ({ store, onClose, onSave }) => {
  const [rating, setRating] = useState(0);
  const [loading, setLoading] = useState(false);
  const [existingRating, setExistingRating] = useState<Rating | null>(null);

  useEffect(() => {
    // Check if user already has a rating for this store
    // This would typically be fetched from the API
    // For now, we'll assume no existing rating
    setExistingRating(null);
  }, [store]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (rating === 0) {
      toast.error('Please select a rating');
      return;
    }

    try {
      setLoading(true);
      
      await ratingsAPI.createOrUpdate({
        store_id: store.id,
        rating: rating,
      });
      
      toast.success(existingRating ? 'Rating updated successfully' : 'Rating submitted successfully');
      onSave();
    } catch (error: any) {
      console.error('Error submitting rating:', error);
      const errorMessage = error.response?.data?.error || 'Failed to submit rating';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      <div className="flex items-center justify-center min-h-screen pt-4 px-4 pb-20 text-center sm:block sm:p-0">
        <div className="fixed inset-0 bg-gray-500 bg-opacity-75 transition-opacity" onClick={onClose}></div>

        <div className="inline-block align-bottom bg-white rounded-lg text-left overflow-hidden shadow-xl transform transition-all sm:my-8 sm:align-middle sm:max-w-lg sm:w-full">
          <form onSubmit={handleSubmit}>
            <div className="bg-white px-4 pt-5 pb-4 sm:p-6 sm:pb-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-medium text-gray-900">
                  {existingRating ? 'Update Rating' : 'Rate Store'}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-6">
                {/* Store Info */}
                <div className="bg-gray-50 rounded-lg p-4">
                  <h4 className="font-medium text-gray-900">{store.name}</h4>
                  <p className="text-sm text-gray-600 mt-1">{store.address}</p>
                  <div className="mt-2">
                    <StarRating 
                      rating={store.average_rating || 0} 
                      showValue 
                      size="sm"
                    />
                    <span className="text-sm text-gray-500 ml-2">
                      ({store.rating_count || 0} reviews)
                    </span>
                  </div>
                </div>

                {/* Rating Selection */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-3">
                    Your Rating
                  </label>
                  <div className="flex items-center space-x-2">
                    <StarRating
                      rating={rating}
                      interactive
                      onRatingChange={setRating}
                      size="lg"
                    />
                    {rating > 0 && (
                      <span className="text-sm text-gray-600 ml-2">
                        {rating} star{rating !== 1 ? 's' : ''}
                      </span>
                    )}
                  </div>
                </div>

                {/* Rating Description */}
                {rating > 0 && (
                  <div className="bg-blue-50 rounded-lg p-3">
                    <p className="text-sm text-blue-800">
                      {rating === 1 && "Poor - Very dissatisfied"}
                      {rating === 2 && "Fair - Somewhat dissatisfied"}
                      {rating === 3 && "Good - Satisfied"}
                      {rating === 4 && "Very Good - Very satisfied"}
                      {rating === 5 && "Excellent - Extremely satisfied"}
                    </p>
                  </div>
                )}
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading || rating === 0}
                className="btn-primary sm:ml-3 sm:w-auto w-full disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  existingRating ? 'Update Rating' : 'Submit Rating'
                )}
              </button>
              <button
                type="button"
                onClick={onClose}
                className="btn-secondary sm:mt-0 sm:w-auto w-full mt-3"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
};

export default RatingModal;
