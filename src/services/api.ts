import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiBaseUrl } from '../config/api';

// API Configuration
const API_BASE_URL = getApiBaseUrl();

// Create axios instance with default config
const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Create public axios instance for routes that don't need auth
const publicApiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 10000,
});

// Add auth token to requests
apiClient.interceptors.request.use(async (config) => {
  try {
    const token = await AsyncStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
  } catch (error) {
    console.error('Error getting token from storage:', error);
  }
  return config;
});

// Handle auth errors
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    // Only log out if the user is on a protected route and the token is missing/expired
    if (
      error.response?.status === 401 &&
      error.config &&
      !error.config.url.includes('/auth/login') &&
      !error.config.url.includes('/auth/register')
    ) {
      try {
        await AsyncStorage.removeItem('token');
        await AsyncStorage.removeItem('user');
        // In React Native, you might want to navigate to login screen instead of reload
        // navigationRef.current?.reset({ index: 0, routes: [{ name: 'Login' }] });
      } catch (storageError) {
        console.error('Error clearing storage:', storageError);
      }
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authApi = {
  async register(userData: { name: string; email: string; password: string; role?: string }) {
    const response = await apiClient.post('/auth/register', userData);
    return response.data;
  },

  async login(credentials: { email: string; password: string }) {
    const response = await apiClient.post('/auth/login', credentials);
    return response.data;
  },

  async getProfile() {
    const response = await apiClient.get('/auth/profile');
    return response.data;
  },

  async updateProfile(userData: any) {
    const response = await apiClient.put('/auth/profile', userData);
    return response.data;
  },

  async changePassword(passwordData: { currentPassword: string; newPassword: string }) {
    const response = await apiClient.put('/auth/change-password', passwordData);
    return response.data;
  }
};

// Menu API
export const menuApi = {
  async getMenuItems() {
    const response = await publicApiClient.get('/menu');
    // Transform _id to id for frontend compatibility
    return response.data.map((item: any) => ({
      ...item,
      id: item._id,
    }));
  },

  async createMenuItem(itemData: any) {
    const response = await apiClient.post('/menu', itemData);
    return response.data;
  },

  async updateMenuItem(id: string, itemData: any) {
    const response = await apiClient.put(`/menu/${id}`, itemData);
    return response.data;
  },

  async deleteMenuItem(id: string) {
    const response = await apiClient.delete(`/menu/${id}`);
    return response.data;
  },

  async getMenuItemsByCategory(category: string) {
    const response = await apiClient.get(`/menu?category=${category}`);
    return response.data;
  }
};

// Order API
export const orderApi = {
  async createOrder(orderData: any) {
    const response = await apiClient.post('/orders', orderData);
    return response.data;
  },

  async getOrders() {
    const response = await apiClient.get('/orders');
    return response.data;
  },

  async getOrderById(id: string) {
    const response = await apiClient.get(`/orders/${id}`);
    return response.data;
  },

  async updateOrderStatus(id: string, status: string) {
    const response = await apiClient.put(`/orders/${id}/status`, { status });
    return response.data;
  },

  async cancelOrder(id: string) {
    const response = await apiClient.put(`/orders/${id}/cancel`);
    return response.data;
  },

  async getUserOrders() {
    const response = await apiClient.get('/orders/user');
    return response.data;
  },

  async getOrderStats(period = '7d') {
    const response = await apiClient.get(`/orders/stats?period=${period}`);
    return response.data;
  },

  async getAllOrders() {
    const response = await apiClient.get('/orders/all');
    return response.data;
  }
};

// User API
export const userApi = {
  async getUsers() {
    const response = await apiClient.get('/users');
    return response.data;
  },

  async getUserById(id: string) {
    const response = await apiClient.get(`/users/${id}`);
    return response.data;
  },

  async updateUser(id: string, userData: any) {
    const response = await apiClient.put(`/users/${id}`, userData);
    return response.data;
  },

  async deleteUser(id: string) {
    const response = await apiClient.delete(`/users/${id}`);
    return response.data;
  },

  async getUserStats() {
    const response = await apiClient.get('/users/stats');
    return response.data;
  }
};

// Payment API
export const paymentApi = {
  async createPaymentIntent(orderData: any) {
    const response = await apiClient.post('/payments/create-intent', orderData);
    return response.data;
  },

  async confirmPayment(paymentIntentId: string) {
    const response = await apiClient.post('/payments/confirm', { paymentIntentId });
    return response.data;
  },

  async refundPayment(paymentIntentId: string, amount?: number) {
    const response = await apiClient.post('/payments/refund', { paymentIntentId, amount });
    return response.data;
  }
};

// Statistics API
export const statsApi = {
  async getOrderStats(period = '7d') {
    const response = await apiClient.get(`/orders/stats?period=${period}`);
    return response.data.data;
  },

  async getUserStats() {
    const response = await apiClient.get('/users/stats');
    return response.data.data;
  },

  async getDashboardStats() {
    const [orderStats, userStats] = await Promise.all([
      this.getOrderStats(),
      this.getUserStats()
    ]);
    return { orderStats, userStats };
  }
};

// Category API
export const categoryApi = {
  async getAll() {
    const response = await publicApiClient.get('/categories');
    // Transform _id to id for frontend compatibility
    return response.data.map((category: any) => ({
      ...category,
      id: category._id,
    }));
  },
  async create(data: { name: string }) {
    const response = await apiClient.post('/categories', data);
    return response.data;
  },
  async update(id: string, data: { name: string }) {
    const response = await apiClient.put(`/categories/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/categories/${id}`);
    return response.data;
  },
};

// Sauce API
export const sauceApi = {
  async getAll() {
    const response = await publicApiClient.get('/sauces');
    return response.data.data;
  },
  async create(data: { name: string }) {
    const response = await apiClient.post('/sauces', data);
    return response.data;
  },
  async update(id: string, data: { name: string }) {
    const response = await apiClient.put(`/sauces/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/sauces/${id}`);
    return response.data;
  },
};

// Drink API
export const drinkApi = {
  async getAll() {
    const response = await publicApiClient.get('/drinks');
    return response.data.data;
  },
  async create(data: { name: string }) {
    const response = await apiClient.post('/drinks', data);
    return response.data;
  },
  async update(id: string, data: { name: string }) {
    const response = await apiClient.put(`/drinks/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/drinks/${id}`);
    return response.data;
  },
};

// Drink XL API
export const drinkXLApi = {
  async getAll() {
    const response = await publicApiClient.get('/drinks-xl');
    return response.data.data;
  },
  async create(data: { name: string; description?: string; price?: number; image?: string }) {
    const response = await apiClient.post('/drinks-xl', data);
    return response.data;
  },
  async update(id: string, data: { name: string; description?: string; price?: number; image?: string }) {
    const response = await apiClient.put(`/drinks-xl/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/drinks-xl/${id}`);
    return response.data;
  },
};

// Price Preset API
export const pricePresetApi = {
  async getAll() {
    const response = await apiClient.get('/price-presets');
    return response.data;
  },
  async create(data: { name: string; value: number }) {
    const response = await apiClient.post('/price-presets', data);
    return response.data;
  },
  async update(id: string, data: { name: string; value: number }) {
    const response = await apiClient.put(`/price-presets/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/price-presets/${id}`);
    return response.data;
  },
};

// Supplement API
export const supplementApi = {
  async getAll() {
    const response = await publicApiClient.get('/supplements');
    return response.data.data;
  },
  async create(data: { name: string; price: number }) {
    const response = await apiClient.post('/supplements', data);
    return response.data;
  },
  async update(id: string, data: { name: string; price: number }) {
    const response = await apiClient.put(`/supplements/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/supplements/${id}`);
    return response.data;
  },
};

// Viande API
export const viandeApi = {
  async getAll() {
    const response = await publicApiClient.get('/viandes');
    return response.data.data;
  },
  async create(data: { name: string }) {
    const response = await apiClient.post('/viandes', data);
    return response.data;
  },
  async update(id: string, data: { name: string }) {
    const response = await apiClient.put(`/viandes/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/viandes/${id}`);
    return response.data;
  },
};

// Taco Size Price API
export const tacoSizePriceApi = {
  async getAll() {
    const response = await apiClient.get('/taco-size-prices');
    return response.data;
  },
  async create(data: { size: string; name: string; price: number; maxMeats: number }) {
    const response = await apiClient.post('/taco-size-prices', data);
    return response.data;
  },
  async update(id: string, data: { size: string; name: string; price: number; maxMeats: number }) {
    const response = await apiClient.put(`/taco-size-prices/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/taco-size-prices/${id}`);
    return response.data;
  },
};

// Taco Offer API
export const tacoOfferApi = {
  async getAll() {
    const response = await publicApiClient.get('/taco-offers');
    return response.data;
  },
  async getAdminAll() {
    const response = await apiClient.get('/taco-offers/admin/all');
    return response.data;
  },
  async getById(id: string) {
    const response = await apiClient.get(`/taco-offers/${id}`);
    return response.data;
  },
  async create(data: any) {
    const response = await apiClient.post('/taco-offers', data);
    return response.data;
  },
  async update(id: string, data: any) {
    const response = await apiClient.put(`/taco-offers/${id}`, data);
    return response.data;
  },
  async delete(id: string) {
    const response = await apiClient.delete(`/taco-offers/${id}`);
    return response.data;
  },
};

// Legacy API methods for backward compatibility
class ApiService {
  private token: string | null = null;

  setToken(token: string) {
    this.token = token;
  }

  clearToken() {
    this.token = null;
  }

  // Authentication
  async login(username: string, password: string) {
    try {
      const response = await authApi.login({ email: username, password });
      const { token, user } = response;
      this.setToken(token);
      return { token, user };
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async logout() {
    this.clearToken();
  }

  // Menu Items
  async getMenuItems(category?: string): Promise<any[]> {
    try {
      if (category) {
        return await menuApi.getMenuItemsByCategory(category);
      }
      return await menuApi.getMenuItems();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getMenuItem(id: string): Promise<any> {
    try {
      const response = await apiClient.get(`/menu/items/${id}`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Categories
  async getCategories(): Promise<any[]> {
    try {
      return await categoryApi.getAll();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Orders
  async createOrder(orderData: any): Promise<any> {
    try {
      return await orderApi.createOrder(orderData);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getOrders(status?: string): Promise<any[]> {
    try {
      return await orderApi.getOrders();
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async getOrder(id: string): Promise<any> {
    try {
      return await orderApi.getOrderById(id);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  async updateOrderStatus(id: string, status: string): Promise<any> {
    try {
      return await orderApi.updateOrderStatus(id, status);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Printer
  async printOrder(orderId: string): Promise<{ success: boolean; message: string }> {
    try {
      const response = await apiClient.post(`/orders/${orderId}/print`);
      return response.data;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  // Error handling
  private handleError(error: any): Error {
    if (error.response) {
      // Server responded with error status
      const message = error.response.data?.message || error.response.data?.error || 'Server error';
      return new Error(message);
    } else if (error.request) {
      // Request was made but no response received
      return new Error('Network error - please check your connection');
    } else {
      // Something else happened
      return new Error(error.message || 'Unknown error occurred');
    }
  }
}

export default new ApiService();
