export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  allergens?: string[];
  isVegetarian?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
}

export interface CartItem {
  menuItem: MenuItem;
  quantity: number;
  specialInstructions?: string;
  customizations?: any; // Customization details from modals
}

export interface Order {
  id: string;
  items: CartItem[];
  totalAmount: number;
  orderTime: Date;
  tableNumber?: string;
  customerName?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed';
}

export interface Category {
  id: string;
  name: string;
  icon: string;
  color: string;
}

export type RootStackParamList = {
  Home: undefined;
  Menu: { category?: string };
  Cart: undefined;
  OrderTicket: { order: Order };
  ItemDetails: { item: MenuItem };
  PrinterSettings: undefined;
  Orders: undefined;
  OrderDetails: { order: any };
};
