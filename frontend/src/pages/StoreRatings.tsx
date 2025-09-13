import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { storesAPI } from '../services/api';
import { Store } from '../types';
import { Star, Store as StoreIcon, Users, TrendingUp } from 'lucide-react';
import DataTable from '../components/DataTable';
import { TableColumn } from '../types';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';

const StoreRatings: React.FC = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      setLoading(true);
      let data: Store[];
      
      if (user?.role === 'admin') {
        data = await storesAPI.getAll();
      } else if (user?.role === 'store_owner') {
        data = await storesAPI.getMyStores();
      } else {
        data = [];
      }
      
      setStores(data);
    } catch (error) {
      console.error('Error fetching stores:', error);
      toast.error('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  };

  const columns: TableColumn[] = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { 
      key: 'average_rating', 
      label: 'Average Rating', 
      sortable: true,
      render: (value, store) => (
        <div className="flex items-center space-x-2">
          <StarRating rating={value || 0} showValue />
          <span className="text-sm text-gray-500">
            ({store.rating_count || 0} reviews)
          </span>
        </div>
      )
    },
    {
      key: 'actions',
      label: 'Actions',
      render: (_, store) => (
        <button className="text-primary-600 hover:text-primary-900 transition-colors flex items-center space-x-1">
          <Star className="h-4 w-4" />
          <span>View Reviews</span>
        </button>
      ),
    },
  ];

  const totalReviews = stores.reduce((sum, store) => sum + (store.rating_count || 0), 0);
  const averageRating = stores.length > 0 
    ? stores.reduce((sum, store) => sum + (store.average_rating || 0), 0) / stores.length
    : 0;

  const getPageTitle = () => {
    if (user?.role === 'admin') {
      return 'All Store Ratings';
    } else if (user?.role === 'store_owner') {
      return 'My Store Ratings';
    }
    return 'Store Ratings';
  };

  const getPageDescription = () => {
    if (user?.role === 'admin') {
      return 'Monitor ratings and reviews across all stores';
    } else if (user?.role === 'store_owner') {
      return 'Monitor ratings and reviews for your stores';
    }
    return 'View store ratings and reviews';
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{getPageTitle()}</h1>
        <p className="mt-2 text-gray-600">{getPageDescription()}</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <StoreIcon className="h-8 w-8 text-primary-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Stores</p>
              <p className="text-2xl font-bold text-gray-900">{stores.length}</p>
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
              <Users className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Reviews</p>
              <p className="text-2xl font-bold text-gray-900">{totalReviews}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Stores Table */}
      {stores.length > 0 ? (
        <DataTable
          data={stores}
          columns={columns}
          searchable
          searchFields={['name', 'address']}
          loading={loading}
        />
      ) : (
        <div className="card p-12 text-center">
          <StoreIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No stores found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {user?.role === 'admin' 
              ? 'No stores have been created yet.'
              : user?.role === 'store_owner'
              ? 'You don\'t have any stores yet.'
              : 'No stores available to view.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default StoreRatings;
