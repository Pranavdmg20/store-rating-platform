import React, { useState, useEffect } from 'react';
import { storesAPI, ratingsAPI } from '../services/api';
import { Store, Rating } from '../types';
import { useAuth } from '../contexts/AuthContext';
import { Star, MapPin, Mail, Plus } from 'lucide-react';
import DataTable from '../components/DataTable';
import { TableColumn } from '../types';
import StarRating from '../components/StarRating';
import toast from 'react-hot-toast';
import StoreModal from '../components/modals/StoreModal';
import RatingModal from '../components/modals/RatingModal';

const Stores: React.FC = () => {
  const { user } = useAuth();
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState(true);
  const [isStoreModalOpen, setIsStoreModalOpen] = useState(false);
  const [isRatingModalOpen, setIsRatingModalOpen] = useState(false);
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);

  useEffect(() => {
    fetchStores();
  }, []);

  const fetchStores = async () => {
    try {
      setLoading(true);
      const data = await storesAPI.getAll();
      setStores(data);
    } catch (error) {
      console.error('Error fetching stores:', error);
      toast.error('Failed to fetch stores');
    } finally {
      setLoading(false);
    }
  };

  const handleCreateStore = () => {
    setSelectedStore(null);
    setIsStoreModalOpen(true);
  };

  const handleRateStore = (store: Store) => {
    setSelectedStore(store);
    setIsRatingModalOpen(true);
  };

  const handleModalClose = () => {
    setIsStoreModalOpen(false);
    setIsRatingModalOpen(false);
    setSelectedStore(null);
  };

  const handleModalSave = () => {
    fetchStores();
    handleModalClose();
  };

  const columns: TableColumn[] = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'email', label: 'Email', sortable: true },
    { 
      key: 'average_rating', 
      label: 'Rating', 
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
        <div className="flex items-center space-x-2">
          {user?.role === 'user' && (
            <button
              onClick={() => handleRateStore(store)}
              className="text-primary-600 hover:text-primary-900 transition-colors flex items-center space-x-1"
            >
              <Star className="h-4 w-4" />
              <span>Rate</span>
            </button>
          )}
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            {user?.role === 'admin' ? 'Store Management' : 'Browse Stores'}
          </h1>
          <p className="mt-2 text-gray-600">
            {user?.role === 'admin' 
              ? 'Manage all stores in the system' 
              : 'Discover and rate stores in your area'}
          </p>
        </div>
        {user?.role === 'admin' && (
          <button
            onClick={handleCreateStore}
            className="btn-primary flex items-center space-x-2"
          >
            <Plus className="h-5 w-5" />
            <span>Add Store</span>
          </button>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <MapPin className="h-8 w-8 text-primary-600" />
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
                {stores.length > 0 
                  ? (stores.reduce((sum, store) => sum + (store.average_rating || 0), 0) / stores.length).toFixed(1)
                  : '0.0'
                }
              </p>
            </div>
          </div>
        </div>

        <div className="card p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <Mail className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Reviews</p>
              <p className="text-2xl font-bold text-gray-900">
                {stores.reduce((sum, store) => sum + (store.rating_count || 0), 0)}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stores Table */}
      <DataTable
        data={stores}
        columns={columns}
        searchable
        searchFields={['name', 'address', 'email']}
        loading={loading}
      />

      {/* Store Modal */}
      {isStoreModalOpen && (
        <StoreModal
          store={selectedStore}
          onClose={handleModalClose}
          onSave={handleModalSave}
        />
      )}

      {/* Rating Modal */}
      {isRatingModalOpen && selectedStore && (
        <RatingModal
          store={selectedStore}
          onClose={handleModalClose}
          onSave={handleModalSave}
        />
      )}
    </div>
  );
};

export default Stores;
