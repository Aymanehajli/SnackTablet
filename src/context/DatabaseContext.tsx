import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import ApiService, { authApi, menuApi, categoryApi, orderApi } from '../services/api';
import { MenuItem, Order, Category } from '../types';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { getApiBaseUrl } from '../config/api';

interface DatabaseState {
  menuItems: MenuItem[];
  categories: Category[];
  orders: Order[];
  isLoading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  user: any | null;
}

type DatabaseAction =
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_ERROR'; payload: string | null }
  | { type: 'SET_MENU_ITEMS'; payload: MenuItem[] }
  | { type: 'SET_CATEGORIES'; payload: Category[] }
  | { type: 'SET_ORDERS'; payload: Order[] }
  | { type: 'ADD_ORDER'; payload: Order }
  | { type: 'UPDATE_ORDER'; payload: Order }
  | { type: 'SET_AUTHENTICATED'; payload: { isAuthenticated: boolean; user: any | null } }
  | { type: 'LOGOUT' };

const initialState: DatabaseState = {
  menuItems: [],
  categories: [],
  orders: [],
  isLoading: false,
  error: null,
  isAuthenticated: false,
  user: null,
};

const databaseReducer = (state: DatabaseState, action: DatabaseAction): DatabaseState => {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    
    case 'SET_MENU_ITEMS':
      return { ...state, menuItems: action.payload };
    
    case 'SET_CATEGORIES':
      return { ...state, categories: action.payload };
    
    case 'SET_ORDERS':
      return { ...state, orders: action.payload };
    
    case 'ADD_ORDER':
      return { ...state, orders: [...state.orders, action.payload] };
    
    case 'UPDATE_ORDER':
      return {
        ...state,
        orders: state.orders.map(order =>
          order.id === action.payload.id ? action.payload : order
        ),
      };
    
    case 'SET_AUTHENTICATED':
      return {
        ...state,
        isAuthenticated: action.payload.isAuthenticated,
        user: action.payload.user,
      };
    
    case 'LOGOUT':
      return {
        ...state,
        isAuthenticated: false,
        user: null,
      };
    
    default:
      return state;
  }
};

interface DatabaseContextType {
  state: DatabaseState;
  // Authentication
  login: (username: string, password: string) => Promise<void>;
  logout: () => void;
  
  // Menu Items
  loadMenuItems: (category?: string) => Promise<void>;
  loadCategories: () => Promise<void>;
  
  // Orders
  loadOrders: (status?: string) => Promise<void>;
  createOrder: (orderData: any) => Promise<Order>;
  updateOrderStatus: (orderId: string, status: string) => Promise<void>;
  printOrder: (orderId: string) => Promise<void>;
  
  // Generic API calls
  apiCall: (endpoint: string, method?: string, data?: any) => Promise<any>;
  
  // Utility
  clearError: () => void;
}

const DatabaseContext = createContext<DatabaseContextType | undefined>(undefined);

export const DatabaseProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(databaseReducer, initialState);

  // Authentication
  const login = async (username: string, password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      dispatch({ type: 'SET_ERROR', payload: null });
      
      const { token, user } = await authApi.login({ email: username, password });
      
      // Store token and user data
      await AsyncStorage.setItem('token', token);
      await AsyncStorage.setItem('user', JSON.stringify(user));
      
      dispatch({
        type: 'SET_AUTHENTICATED',
        payload: { isAuthenticated: true, user },
      });
      
      // Load initial data after login
      await Promise.all([
        loadMenuItems(),
        loadCategories(),
        loadOrders(),
      ]);
      
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = async () => {
    try {
      await AsyncStorage.removeItem('token');
      await AsyncStorage.removeItem('user');
    } catch (error) {
      console.error('Error clearing storage:', error);
    }
    dispatch({ type: 'LOGOUT' });
  };

  // Menu Items
  const loadMenuItems = async (category?: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const menuItems = await menuApi.getMenuItems();
      dispatch({ type: 'SET_MENU_ITEMS', payload: menuItems });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const loadCategories = async () => {
    try {
      console.log('Loading categories...');
      const categories = await categoryApi.getAll();
      console.log('Categories loaded:', categories);
      dispatch({ type: 'SET_CATEGORIES', payload: categories });
    } catch (error) {
      console.error('Error loading categories:', error);
      dispatch({ type: 'SET_ERROR', payload: error.message });
    }
  };

  // Orders
  const loadOrders = async (status?: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const orders = await orderApi.getOrders();
      dispatch({ type: 'SET_ORDERS', payload: orders });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const createOrder = async (orderData: any): Promise<Order> => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      const order = await orderApi.createOrder(orderData);
      dispatch({ type: 'ADD_ORDER', payload: order });
      return order;
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const updateOrderStatus = async (orderId: string, status: string) => {
    try {
      const order = await orderApi.updateOrderStatus(orderId, status);
      dispatch({ type: 'UPDATE_ORDER', payload: order });
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    }
  };

  const printOrder = async (orderId: string) => {
    try {
      await ApiService.printOrder(orderId);
    } catch (error) {
      dispatch({ type: 'SET_ERROR', payload: error.message });
      throw error;
    }
  };

  const clearError = () => {
    dispatch({ type: 'SET_ERROR', payload: null });
  };

  // Generic API call function
  const apiCall = async (endpoint: string, method: string = 'GET', data?: any) => {
    try {
      const token = await AsyncStorage.getItem('token');
      const headers: any = {
        'Content-Type': 'application/json',
      };
      
      if (token) {
        headers.Authorization = `Bearer ${token}`;
      }

      const config: any = {
        method,
        headers,
      };

      if (data && (method === 'POST' || method === 'PUT' || method === 'PATCH')) {
        config.body = JSON.stringify(data);
      }

      const response = await fetch(`${getApiBaseUrl()}${endpoint}`, config);
      
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}: ${response.statusText}`);
      }

      const result = await response.json();
      return result;
    } catch (error) {
      console.error(`API call failed (${method} ${endpoint}):`, error);
      throw error;
    }
  };

  // Initialize data when the app starts
  useEffect(() => {
    const initializeData = async () => {
      try {
        await Promise.all([
          loadCategories(),
          loadMenuItems(),
        ]);
      } catch (error) {
        console.error('Error initializing data:', error);
      }
    };

    initializeData();
  }, []);

  return (
    <DatabaseContext.Provider
      value={{
        state,
        login,
        logout,
        loadMenuItems,
        loadCategories,
        loadOrders,
        createOrder,
        updateOrderStatus,
        printOrder,
        apiCall,
        clearError,
      }}
    >
      {children}
    </DatabaseContext.Provider>
  );
};

export const useDatabase = () => {
  const context = useContext(DatabaseContext);
  if (context === undefined) {
    throw new Error('useDatabase must be used within a DatabaseProvider');
  }
  return context;
};
