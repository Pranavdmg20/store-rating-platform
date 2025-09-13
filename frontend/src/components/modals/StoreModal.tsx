import React, { useState, useEffect } from 'react';
import { Store, User } from '../../types';
import { storesAPI, usersAPI } from '../../services/api';
import { X } from 'lucide-react';
import toast from 'react-hot-toast';

interface StoreModalProps {
  store: Store | null;
  onClose: () => void;
  onSave: () => void;
}

const StoreModal: React.FC<StoreModalProps> = ({ store, onClose, onSave }) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    address: '',
    owner_id: '',
  });
  const [storeOwners, setStoreOwners] = useState<User[]>([]);
  const [errors, setErrors] = useState<{ [key: string]: string }>({});
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStoreOwners();
    if (store) {
      setFormData({
        name: store.name,
        email: store.email,
        address: store.address,
        owner_id: store.owner_id.toString(),
      });
    } else {
      setFormData({
        name: '',
        email: '',
        address: '',
        owner_id: '',
      });
    }
    setErrors({});
  }, [store]);

  const fetchStoreOwners = async () => {
    try {
      const users = await usersAPI.getAll();
      const owners = users.filter(user => user.role === 'store_owner');
      setStoreOwners(owners);
    } catch (error) {
      console.error('Error fetching store owners:', error);
    }
  };

  const validateForm = () => {
    const newErrors: { [key: string]: string } = {};

    if (!formData.name.trim()) {
      newErrors.name = 'Store name is required';
    }

    if (!formData.email.trim()) {
      newErrors.email = 'Email is required';
    } else if (!/\S+@\S+\.\S+/.test(formData.email)) {
      newErrors.email = 'Email is invalid';
    }

    if (!formData.address.trim()) {
      newErrors.address = 'Address is required';
    }

    if (!formData.owner_id) {
      newErrors.owner_id = 'Store owner is required';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    try {
      setLoading(true);
      
      if (store) {
        // Update existing store
        await storesAPI.update(store.id, {
          name: formData.name,
          email: formData.email,
          address: formData.address,
          owner_id: parseInt(formData.owner_id),
        });
        toast.success('Store updated successfully');
      } else {
        // Create new store
        await storesAPI.create({
          name: formData.name,
          email: formData.email,
          address: formData.address,
          owner_id: parseInt(formData.owner_id),
        });
        toast.success('Store created successfully');
      }
      
      onSave();
    } catch (error: any) {
      console.error('Error saving store:', error);
      const errorMessage = error.response?.data?.error || 'Failed to save store';
      toast.error(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    
    // Clear error when user starts typing
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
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
                  {store ? 'Edit Store' : 'Create Store'}
                </h3>
                <button
                  type="button"
                  onClick={onClose}
                  className="text-gray-400 hover:text-gray-600"
                >
                  <X className="h-6 w-6" />
                </button>
              </div>

              <div className="space-y-4">
                <div>
                  <label htmlFor="name" className="block text-sm font-medium text-gray-700">
                    Store Name
                  </label>
                  <input
                    type="text"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    className={`input-field mt-1 ${errors.name ? 'border-red-300 focus:ring-red-500' : ''}`}
                    placeholder="Enter store name"
                  />
                  {errors.name && (
                    <p className="mt-1 text-sm text-red-600">{errors.name}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="email" className="block text-sm font-medium text-gray-700">
                    Email
                  </label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    className={`input-field mt-1 ${errors.email ? 'border-red-300 focus:ring-red-500' : ''}`}
                    placeholder="Enter store email"
                  />
                  {errors.email && (
                    <p className="mt-1 text-sm text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="address" className="block text-sm font-medium text-gray-700">
                    Address
                  </label>
                  <textarea
                    name="address"
                    rows={3}
                    value={formData.address}
                    onChange={handleChange}
                    className={`input-field mt-1 ${errors.address ? 'border-red-300 focus:ring-red-500' : ''}`}
                    placeholder="Enter store address"
                  />
                  {errors.address && (
                    <p className="mt-1 text-sm text-red-600">{errors.address}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="owner_id" className="block text-sm font-medium text-gray-700">
                    Store Owner
                  </label>
                  <select
                    name="owner_id"
                    value={formData.owner_id}
                    onChange={handleChange}
                    className={`input-field mt-1 ${errors.owner_id ? 'border-red-300 focus:ring-red-500' : ''}`}
                  >
                    <option value="">Select a store owner</option>
                    {storeOwners.map((owner) => (
                      <option key={owner.id} value={owner.id}>
                        {owner.name}
                      </option>
                    ))}
                  </select>
                  {errors.owner_id && (
                    <p className="mt-1 text-sm text-red-600">{errors.owner_id}</p>
                  )}
                </div>
              </div>
            </div>

            <div className="bg-gray-50 px-4 py-3 sm:px-6 sm:flex sm:flex-row-reverse">
              <button
                type="submit"
                disabled={loading}
                className="btn-primary sm:ml-3 sm:w-auto w-full"
              >
                {loading ? (
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                ) : (
                  store ? 'Update Store' : 'Create Store'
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

export default StoreModal;
