import React, { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { dashboardAPI, storesAPI, ratingsAPI } from '../services/api';
import { DashboardMetrics, Store, Rating } from '../types';
import { 
  Users, 
  Store as StoreIcon, 
  Star, 
  TrendingUp,
  BarChart3,
  Eye
} from 'lucide-react';
import StarRating from '../components/StarRating';
import DataTable from '../components/DataTable';
import { TableColumn } from '../types';

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [recentStores, setRecentStores] = useState<Store[]>([]);
  const [recentRatings, setRecentRatings] = useState<Rating[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        if (user?.role === 'admin') {
          // Admin dashboard
          const [metricsData, storesData] = await Promise.all([
            dashboardAPI.getMetrics(),
            storesAPI.getAll()
          ]);
          
          setMetrics(metricsData);
          setRecentStores(storesData.slice(0, 5));
        } else if (user?.role === 'store_owner') {
          // Store owner dashboard
          const [myStores, myRatings] = await Promise.all([
            storesAPI.getMyStores(),
            ratingsAPI.getMyRatings()
          ]);
          
          setRecentStores(myStores);
          setRecentRatings(myRatings.slice(0, 5));
        } else if (user?.role === 'user') {
          // User dashboard
          const [storesData, myRatings] = await Promise.all([
            storesAPI.getAll(),
            ratingsAPI.getMyRatings()
          ]);
          
          setRecentStores(storesData.slice(0, 5));
          setRecentRatings(myRatings.slice(0, 5));
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, [user]);

  const getDashboardTitle = () => {
    switch (user?.role) {
      case 'admin':
        return 'Admin Dashboard';
      case 'store_owner':
        return 'Store Owner Dashboard';
      case 'user':
        return 'Welcome to Store Rating Platform';
      default:
        return 'Dashboard';
    }
  };

  const getDashboardDescription = () => {
    switch (user?.role) {
      case 'admin':
        return 'Manage users, stores, and monitor platform activity';
      case 'store_owner':
        return 'Monitor your stores and customer feedback';
      case 'user':
        return 'Discover stores and share your experiences';
      default:
        return '';
    }
  };

  const storeColumns: TableColumn[] = [
    { key: 'name', label: 'Store Name', sortable: true },
    { key: 'address', label: 'Address', sortable: true },
    { key: 'average_rating', label: 'Rating', sortable: true, render: (value) => (
      <StarRating rating={value || 0} showValue />
    )},
    { key: 'rating_count', label: 'Reviews', sortable: true },
  ];

  const ratingColumns: TableColumn[] = [
    { key: 'store_name', label: 'Store', sortable: true },
    { key: 'rating', label: 'Rating', sortable: true, render: (value) => (
      <StarRating rating={value} />
    )},
    { key: 'updated_at', label: 'Date', sortable: true, render: (value) => (
      new Date(value).toLocaleDateString()
    )},
  ];

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 rounded w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="card p-6">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
                <div className="h-8 bg-gray-200 rounded w-1/3"></div>
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">{getDashboardTitle()}</h1>
        <p className="mt-2 text-gray-600">{getDashboardDescription()}</p>
      </div>

      {/* Metrics Cards */}
      {user?.role === 'admin' && metrics && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Users className="h-8 w-8 text-primary-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Users</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalUsers}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <StoreIcon className="h-8 w-8 text-green-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Stores</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalStores}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Star className="h-8 w-8 text-yellow-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Total Ratings</p>
                <p className="text-2xl font-bold text-gray-900">{metrics.totalRatings}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-8 w-8 text-blue-600" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-500">Average Rating</p>
                <p className="text-2xl font-bold text-gray-900">
                  {metrics.averageRating.toFixed(1)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Store Owner Metrics */}
      {user?.role === 'store_owner' && recentStores.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recentStores.map((store) => (
            <div key={store.id} className="card p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-lg font-semibold text-gray-900">{store.name}</h3>
                  <p className="text-sm text-gray-600">{store.address}</p>
                </div>
                <div className="text-right">
                  <div className="flex items-center space-x-1">
                    <StarRating rating={store.average_rating || 0} showValue />
                  </div>
                  <p className="text-sm text-gray-500">
                    {store.rating_count || 0} reviews
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Recent Stores */}
      {recentStores.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">
              {user?.role === 'admin' ? 'Recent Stores' : 
               user?.role === 'store_owner' ? 'My Stores' : 'Featured Stores'}
            </h2>
            <button className="btn-primary flex items-center space-x-2">
              <Eye className="h-4 w-4" />
              <span>View All</span>
            </button>
          </div>
          <DataTable
            data={recentStores}
            columns={storeColumns}
            searchable
            searchFields={['name', 'address']}
          />
        </div>
      )}

      {/* Recent Ratings */}
      {recentRatings.length > 0 && (
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Recent Ratings</h2>
            <button className="btn-primary flex items-center space-x-2">
              <BarChart3 className="h-4 w-4" />
              <span>View All</span>
            </button>
          </div>
          <DataTable
            data={recentRatings}
            columns={ratingColumns}
            searchable
            searchFields={['store_name']}
          />
        </div>
      )}

      {/* Empty State */}
      {recentStores.length === 0 && recentRatings.length === 0 && (
        <div className="text-center py-12">
          <StoreIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No data available</h3>
          <p className="mt-1 text-sm text-gray-500">
            {user?.role === 'admin' 
              ? 'No stores or ratings found in the system.'
              : user?.role === 'store_owner'
              ? 'You don\'t have any stores yet.'
              : 'No stores or ratings to display.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default Dashboard;
