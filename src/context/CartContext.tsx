import React, { createContext, useContext, useReducer, ReactNode } from 'react';
import { CartItem, MenuItem, Order } from '../types';

interface CartState {
  items: CartItem[];
  totalAmount: number;
}

type CartAction =
  | { type: 'ADD_ITEM'; payload: MenuItem }
  | { type: 'ADD_CUSTOMIZED_ITEM'; payload: { item: MenuItem; customizations?: any } }
  | { type: 'REMOVE_ITEM'; payload: string }
  | { type: 'UPDATE_QUANTITY'; payload: { id: string; quantity: number } }
  | { type: 'CLEAR_CART' }
  | { type: 'ADD_SPECIAL_INSTRUCTIONS'; payload: { id: string; instructions: string } };

const initialState: CartState = {
  items: [],
  totalAmount: 0,
};

const cartReducer = (state: CartState, action: CartAction): CartState => {
  switch (action.type) {
    case 'ADD_ITEM': {
      const existingItem = state.items.find(item => item.menuItem.id === action.payload.id);
      
      if (existingItem) {
        const updatedItems = state.items.map(item =>
          item.menuItem.id === action.payload.id
            ? { ...item, quantity: item.quantity + 1 }
            : item
        );
        return {
          ...state,
          items: updatedItems,
          totalAmount: updatedItems.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0),
        };
      } else {
        const newItem: CartItem = {
          menuItem: action.payload,
          quantity: 1,
        };
        const updatedItems = [...state.items, newItem];
        return {
          ...state,
          items: updatedItems,
          totalAmount: updatedItems.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0),
        };
      }
    }
    
    case 'ADD_CUSTOMIZED_ITEM': {
      const newItem: CartItem = {
        menuItem: action.payload.item,
        quantity: 1,
        customizations: action.payload.customizations,
      };
      const updatedItems = [...state.items, newItem];
      return {
        ...state,
        items: updatedItems,
        totalAmount: updatedItems.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0),
      };
    }
    
    case 'REMOVE_ITEM': {
      const updatedItems = state.items.filter(item => item.menuItem.id !== action.payload);
      return {
        ...state,
        items: updatedItems,
        totalAmount: updatedItems.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0),
      };
    }
    
    case 'UPDATE_QUANTITY': {
      const updatedItems = state.items.map(item =>
        item.menuItem.id === action.payload.id
          ? { ...item, quantity: action.payload.quantity }
          : item
      ).filter(item => item.quantity > 0);
      
      return {
        ...state,
        items: updatedItems,
        totalAmount: updatedItems.reduce((total, item) => total + (item.menuItem.price * item.quantity), 0),
      };
    }
    
    case 'ADD_SPECIAL_INSTRUCTIONS': {
      const updatedItems = state.items.map(item =>
        item.menuItem.id === action.payload.id
          ? { ...item, specialInstructions: action.payload.instructions }
          : item
      );
      return {
        ...state,
        items: updatedItems,
      };
    }
    
    case 'CLEAR_CART':
      return initialState;
    
    default:
      return state;
  }
};

interface CartContextType {
  state: CartState;
  addItem: (item: MenuItem) => void;
  addCustomizedItem: (item: MenuItem, customizations?: any) => void;
  removeItem: (id: string) => void;
  updateQuantity: (id: string, quantity: number) => void;
  addSpecialInstructions: (id: string, instructions: string) => void;
  clearCart: () => void;
  createOrder: () => Order;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

export const CartProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(cartReducer, initialState);

  const addItem = (item: MenuItem) => {
    dispatch({ type: 'ADD_ITEM', payload: item });
  };

  const addCustomizedItem = (item: MenuItem, customizations?: any) => {
    dispatch({ type: 'ADD_CUSTOMIZED_ITEM', payload: { item, customizations } });
  };

  const removeItem = (id: string) => {
    dispatch({ type: 'REMOVE_ITEM', payload: id });
  };

  const updateQuantity = (id: string, quantity: number) => {
    dispatch({ type: 'UPDATE_QUANTITY', payload: { id, quantity } });
  };

  const addSpecialInstructions = (id: string, instructions: string) => {
    dispatch({ type: 'ADD_SPECIAL_INSTRUCTIONS', payload: { id, instructions } });
  };

  const clearCart = () => {
    dispatch({ type: 'CLEAR_CART' });
  };

  const createOrder = (): Order => {
    return {
      id: Date.now().toString(),
      items: state.items,
      totalAmount: state.totalAmount,
      orderTime: new Date(),
      status: 'pending',
    };
  };

  return (
    <CartContext.Provider
      value={{
        state,
        addItem,
        addCustomizedItem,
        removeItem,
        updateQuantity,
        addSpecialInstructions,
        clearCart,
        createOrder,
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (context === undefined) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
