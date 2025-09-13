import React, { useState, useEffect } from 'react';
import { ratingsAPI } from '../services/api';
import { Rating } from '../types';
import { Star, Calendar, Store as StoreIcon } from 'lucide-react';
import DataTable from '../components/DataTable';
import { TableColumn } from '../types';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';

const MyRatings: React.FC = () => {
  const [ratings, setRatings] = useState<(Rating & { store_name: string })[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchMyRatings();
  }, []);

  const fetchMyRatings = async () => {
    try {
      setLoading(true);
      const data = await ratingsAPI.getMyRatings();
      setRatings(data);
    } catch (error) {
      console.error('Error fetching my ratings:', error);
      toast.error('Failed to fetch your ratings');
    } finally {
      setLoading(false);
    }
  };

  const columns: TableColumn[] = [
    { key: 'store_name', label: 'Store', sortable: true },
    { 
      key: 'rating', 
      label: 'Rating', 
      sortable: true,
      render: (value) => <StarRating rating={value} />
    },
    { 
      key: 'updated_at', 
      label: 'Date', 
      sortable: true,
      render: (value) => (
        <div className="flex items-center space-x-2">
          <Calendar className="h-4 w-4 text-gray-400" />
          <span>{new Date(value).toLocaleDateString()}</span>
        </div>
      )
    },
  ];

  const averageRating = ratings.length > 0 
    ? ratings.reduce((sum, rating) => sum + rating.rating, 0) / ratings.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">My Ratings</h1>
        <p className="mt-2 text-gray-600">View and manage your store ratings</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Star className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Ratings</p>
              <p className="text-2xl font-bold text-gray-900">{ratings.length}</p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Star className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Average Rating</p>
              <p className="text-2xl font-bold text-gray-900">
                {averageRating.toFixed(1)}
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <StoreIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Stores Rated</p>
              <p className="text-2xl font-bold text-gray-900">
                {new Set(ratings.map(r => r.store_id)).size}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Ratings Table */}
      {ratings.length > 0 ? (
        <DataTable
          data={ratings}
          columns={columns}
          searchable
          searchFields={['store_name']}
          loading={loading}
        />
      ) : (
        <div className="card p-12 text-center">
          <Star className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No ratings found</h3>
          <p className="mt-1 text-sm text-gray-500">
            You haven't rated any stores yet. Start by browsing stores and sharing your experiences.
          </p>
        </div>
      )}
    </div>
  );
};

export default MyRatings;
