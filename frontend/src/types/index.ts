export interface User {
  id: number;
  name: string;
  email: string;
  address: string;
  role: 'admin' | 'user' | 'store_owner';
  created_at?: string;
}

export interface Store {
  id: number;
  name: string;
  email: string;
  address: string;
  owner_id: number;
  created_at?: string;
  average_rating?: number;
  rating_count?: number;
}

export interface Rating {
  id: number;
  user_id: number;
  store_id: number;
  rating: number;
  created_at: string;
  updated_at: string;
  store_name?: string;
  user_name?: string;
}

export interface AuthContextType {
  user: User | null;
  token: string | null;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: RegisterData) => Promise<void>;
  logout: () => void;
  loading: boolean;
}

export interface RegisterData {
  name: string;
  email: string;
  address: string;
  password: string;
}

export interface LoginData {
  email: string;
  password: string;
}

export interface DashboardMetrics {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
  averageRating: number;
}

export interface ApiResponse<T = any> {
  message?: string;
  error?: string;
  details?: any;
  data?: T;
}

export interface TableColumn {
  key: string;
  label: string;
  sortable?: boolean;
  render?: (value: any, item: any) => React.ReactNode;
}

export interface SortConfig {
  key: string;
  direction: 'asc' | 'desc';
}
