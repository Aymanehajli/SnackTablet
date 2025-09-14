import mongoose, { Schema, Document } from 'mongoose';

// Menu Item Interface
export interface IMenuItem extends Document {
  name: string;
  description: string;
  price: number;
  category: string;
  image?: string;
  allergens?: string[];
  isVegetarian?: boolean;
  isVegan?: boolean;
  isGlutenFree?: boolean;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Menu Item Schema
const MenuItemSchema = new Schema<IMenuItem>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  description: {
    type: String,
    required: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  category: {
    type: String,
    required: true,
  },
  image: {
    type: String,
  },
  allergens: [{
    type: String,
  }],
  isVegetarian: {
    type: Boolean,
    default: false,
  },
  isVegan: {
    type: Boolean,
    default: false,
  },
  isGlutenFree: {
    type: Boolean,
    default: false,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Order Item Interface
export interface IOrderItem {
  menuItem: mongoose.Types.ObjectId;
  quantity: number;
  specialInstructions?: string;
  price: number; // Store price at time of order
}

// Order Interface
export interface IOrder extends Document {
  orderNumber: string;
  items: IOrderItem[];
  totalAmount: number;
  tax: number;
  finalTotal: number;
  tableNumber?: string;
  customerName?: string;
  customerPhone?: string;
  status: 'pending' | 'confirmed' | 'preparing' | 'ready' | 'completed' | 'cancelled';
  orderType: 'dine-in' | 'takeout' | 'delivery';
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Order Schema
const OrderSchema = new Schema<IOrder>({
  orderNumber: {
    type: String,
    required: true,
    unique: true,
  },
  items: [{
    menuItem: {
      type: Schema.Types.ObjectId,
      ref: 'MenuItem',
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    specialInstructions: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    },
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  tax: {
    type: Number,
    required: true,
    min: 0,
  },
  finalTotal: {
    type: Number,
    required: true,
    min: 0,
  },
  tableNumber: {
    type: String,
  },
  customerName: {
    type: String,
  },
  customerPhone: {
    type: String,
  },
  status: {
    type: String,
    enum: ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'],
    default: 'pending',
  },
  orderType: {
    type: String,
    enum: ['dine-in', 'takeout', 'delivery'],
    default: 'dine-in',
  },
  notes: {
    type: String,
  },
}, {
  timestamps: true,
});

// Category Interface
export interface ICategory extends Document {
  name: string;
  displayName: string;
  icon: string;
  color: string;
  sortOrder: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Category Schema
const CategorySchema = new Schema<ICategory>({
  name: {
    type: String,
    required: true,
    unique: true,
  },
  displayName: {
    type: String,
    required: true,
  },
  icon: {
    type: String,
    required: true,
  },
  color: {
    type: String,
    required: true,
  },
  sortOrder: {
    type: Number,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// User Interface for staff authentication
export interface IUser extends Document {
  username: string;
  password: string;
  role: 'admin' | 'staff' | 'kitchen';
  isActive: boolean;
  lastLogin?: Date;
  createdAt: Date;
  updatedAt: Date;
}

// User Schema
const UserSchema = new Schema<IUser>({
  username: {
    type: String,
    required: true,
    unique: true,
    trim: true,
  },
  password: {
    type: String,
    required: true,
  },
  role: {
    type: String,
    enum: ['admin', 'staff', 'kitchen'],
    default: 'staff',
  },
  isActive: {
    type: Boolean,
    default: true,
  },
  lastLogin: {
    type: Date,
  },
}, {
  timestamps: true,
});

// Generate order number
OrderSchema.pre('save', async function(next) {
  if (this.isNew) {
    const count = await mongoose.model('Order').countDocuments();
    this.orderNumber = `ORD-${String(count + 1).padStart(4, '0')}`;
  }
  next();
});

// Sauce Interface
export interface ISauce extends Document {
  name: string;
  price?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Sauce Schema
const SauceSchema = new Schema<ISauce>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    min: 0,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Supplement Interface
export interface ISupplement extends Document {
  name: string;
  price: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Supplement Schema
const SupplementSchema = new Schema<ISupplement>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    required: true,
    min: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Viande Interface
export interface IViande extends Document {
  id?: string;
  name: string;
  isActive?: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

// Viande Schema
const ViandeSchema = new Schema<IViande>({
  id: {
    type: String,
    unique: true,
    sparse: true,
  },
  name: {
    type: String,
    required: true,
    trim: true,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Drink Interface
export interface IDrink extends Document {
  name: string;
  price?: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

// Drink Schema
const DrinkSchema = new Schema<IDrink>({
  name: {
    type: String,
    required: true,
    trim: true,
  },
  price: {
    type: Number,
    min: 0,
    default: 0,
  },
  isActive: {
    type: Boolean,
    default: true,
  },
}, {
  timestamps: true,
});

// Kitchen Order Interface
export interface IKitchenOrder extends Document {
  orderNumber: number; // Auto-increment order number
  items: IOrderItem[];
  totalAmount: number;
  tableNumber?: string;
  customerName?: string;
  orderTime: Date;
  paymentMethod?: 'card' | 'cash' | 'both';
  cardAmount?: number;
  cashAmount?: number;
  notes?: string;
  createdAt: Date;
  updatedAt: Date;
}

// Kitchen Order Schema
const KitchenOrderSchema = new Schema<IKitchenOrder>({
  orderNumber: {
    type: Number,
    required: true,
    unique: true,
  },
  items: [{
    menuItem: {
      type: String, // Changed from ObjectId to String to store name/ID
      required: true,
    },
    menuItemName: {
      type: String,
      required: true,
    },
    quantity: {
      type: Number,
      required: true,
      min: 1,
    },
    specialInstructions: {
      type: String,
    },
    price: {
      type: Number,
      required: true,
    },
    customizations: {
      type: Schema.Types.Mixed,
    },
  }],
  totalAmount: {
    type: Number,
    required: true,
    min: 0,
  },
  tableNumber: {
    type: String,
  },
  customerName: {
    type: String,
  },
  orderTime: {
    type: Date,
    required: true,
    default: Date.now,
  },
  paymentMethod: {
    type: String,
    enum: ['card', 'cash', 'both'],
  },
  cardAmount: {
    type: Number,
    min: 0,
  },
  cashAmount: {
    type: Number,
    min: 0,
  },
  notes: {
    type: String,
  },
}, {
  timestamps: true,
});

// Create models
export const MenuItem = mongoose.model<IMenuItem>('MenuItem', MenuItemSchema);
export const Order = mongoose.model<IOrder>('Order', OrderSchema);
export const Category = mongoose.model<ICategory>('Category', CategorySchema);
export const User = mongoose.model<IUser>('User', UserSchema);
export const Sauce = mongoose.model<ISauce>('Sauce', SauceSchema);
export const Supplement = mongoose.model<ISupplement>('Supplement', SupplementSchema);
export const Viande = mongoose.model<IViande>('Viande', ViandeSchema);
export const Drink = mongoose.model<IDrink>('Drink', DrinkSchema);
export const KitchenOrder = mongoose.model<IKitchenOrder>('KitchenOrder', KitchenOrderSchema);
