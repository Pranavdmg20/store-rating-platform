import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';
import Layout from './components/Layout';
import LoginForm from './components/auth/LoginForm';
import RegisterForm from './components/auth/RegisterForm';
import Dashboard from './pages/Dashboard';
import Users from './pages/Users';
import Stores from './pages/Stores';
import MyStores from './pages/MyStores';
import MyRatings from './pages/MyRatings';
import StoreRatings from './pages/StoreRatings';
import Profile from './pages/Profile';
import Unauthorized from './pages/Unauthorized';

const AppRoutes: React.FC = () => {
  const { user } = useAuth();

  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<LoginForm />} />
      <Route path="/register" element={<RegisterForm />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Protected routes */}
      <Route
        path="/"
        element={
          <ProtectedRoute>
            <Layout>
              <Dashboard />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Admin routes */}
      <Route
        path="/users"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <Users />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/stores"
        element={
          <ProtectedRoute allowedRoles={['admin', 'user']}>
            <Layout>
              <Stores />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/ratings"
        element={
          <ProtectedRoute allowedRoles={['admin']}>
            <Layout>
              <StoreRatings />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Store owner routes */}
      <Route
        path="/my-stores"
        element={
          <ProtectedRoute allowedRoles={['store_owner']}>
            <Layout>
              <MyStores />
            </Layout>
          </ProtectedRoute>
        }
      />

      <Route
        path="/store-ratings"
        element={
          <ProtectedRoute allowedRoles={['store_owner']}>
            <Layout>
              <StoreRatings />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* User routes */}
      <Route
        path="/my-ratings"
        element={
          <ProtectedRoute allowedRoles={['user']}>
            <Layout>
              <MyRatings />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Common routes */}
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Layout>
              <Profile />
            </Layout>
          </ProtectedRoute>
        }
      />

      {/* Default redirect */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};

const App: React.FC = () => {
  return (
    <AuthProvider>
      <Router>
        <div className="App">
          <AppRoutes />
          <Toaster
            position="top-right"
            toastOptions={{
              duration: 4000,
              style: {
                background: '#363636',
                color: '#fff',
              },
              success: {
                duration: 3000,
                iconTheme: {
                  primary: '#10B981',
                  secondary: '#fff',
                },
              },
              error: {
                duration: 5000,
                iconTheme: {
                  primary: '#EF4444',
                  secondary: '#fff',
                },
              },
            }}
          />
        </div>
      </Router>
    </AuthProvider>
  );
};

export default App;
