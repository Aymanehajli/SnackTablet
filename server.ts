import express from 'express';
import cors from 'cors';
import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import Database from './src/utils/database';
import { MenuItem, Order, Category, User, Sauce, Supplement, Viande, Drink, KitchenOrder } from './src/models';
import { AuthService, authMiddleware, requireRole } from './src/utils/auth';

const app = express();
const PORT = parseInt(process.env.PORT || '3000', 10);

// Middleware
app.use(cors({
  origin: true, // Allow all origins in development
  credentials: true,
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
  allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With'],
}));
app.use(express.json());

// Initialize database
const db = Database.getInstance();

// Routes

// Authentication routes
app.post('/api/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: 'Username and password are required' });
    }

    const user = await User.findOne({ username, isActive: true });
    if (!user) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }

    // Update last login
    user.lastLogin = new Date();
    await user.save();

    const token = AuthService.generateToken({
      userId: (user._id as any).toString(),
      username: user.username,
      role: user.role,
    });

    res.json({
      token,
      user: {
        id: user._id,
        username: user.username,
        role: user.role,
      },
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Categories routes
app.get('/api/categories', async (req, res) => {
  try {
    const categories = await Category.find({}).sort({ createdAt: 1 });
    res.json(categories);
  } catch (error) {
    console.error('Get categories error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/categories', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const { name, displayName, icon, color, sortOrder } = req.body;
    
    const category = new Category({
      name,
      displayName: displayName || name,
      icon: icon || '🍽️',
      color: color || '#000000',
      sortOrder: sortOrder || 0,
    });

    await category.save();
    res.status(201).json(category);
  } catch (error) {
    console.error('Create category error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Menu routes
app.get('/api/menu', async (req, res) => {
  try {
    const { category } = req.query;
    const query: any = {};
    
    if (category) {
      query.category = category;
    }

    // Get regular menu items
    const menuItems = await MenuItem.find(query);
    
    // Get burgers from burgers collection if no specific category or if category is Burgers
    let burgers: any[] = [];
    if (!category || category === 'Burgers') {
      try {
        const db = mongoose.connection.db;
        const burgersData = await db.collection('burgers').find({}).sort({ name: 1 }).toArray();
        
        // Transform burgers data to match MenuItem format
        burgers = burgersData.map(burger => ({
          _id: burger._id,
          id: burger.id,
          name: burger.name,
          price: burger.price,
          menuPrice: burger.menuPrice,
          category: 'Burgers',
          description: `${burger.name} - Classic burger`,
          available: true,
          isActive: true,
          createdAt: new Date(),
          updatedAt: new Date()
        }));
      } catch (burgerError) {
        console.error('Error fetching burgers:', burgerError);
      }
    }
    
    // Combine menu items and burgers
    const allItems = [...menuItems, ...burgers];
    
    res.json(allItems);
  } catch (error) {
    console.error('Get menu items error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/menu', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const menuItem = new MenuItem(req.body);
    await menuItem.save();
    res.status(201).json(menuItem);
  } catch (error) {
    console.error('Create menu item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/menu/:id', async (req, res) => {
  try {
    const item = await MenuItem.findById(req.params.id);
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(item);
  } catch (error) {
    console.error('Get menu item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.put('/api/menu/:id', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, req.body, { new: true });
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json(item);
  } catch (error) {
    console.error('Update menu item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.delete('/api/menu/:id', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const item = await MenuItem.findByIdAndUpdate(req.params.id, { isActive: false }, { new: true });
    if (!item) {
      return res.status(404).json({ error: 'Menu item not found' });
    }
    res.json({ message: 'Menu item deleted successfully' });
  } catch (error) {
    console.error('Delete menu item error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Sauce routes
app.get('/api/sauces', async (req, res) => {
  try {
    const sauces = await Sauce.find({}).sort({ name: 1 });
    res.json({ data: sauces });
  } catch (error) {
    console.error('Get sauces error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/sauces', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const sauce = new Sauce(req.body);
    await sauce.save();
    res.status(201).json(sauce);
  } catch (error) {
    console.error('Create sauce error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Supplement routes
app.get('/api/supplements', async (req, res) => {
  try {
    const supplements = await Supplement.find({}).sort({ name: 1 });
    res.json({ data: supplements });
  } catch (error) {
    console.error('Get supplements error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/supplements', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const supplement = new Supplement(req.body);
    await supplement.save();
    res.status(201).json(supplement);
  } catch (error) {
    console.error('Create supplement error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Viande routes
app.get('/api/viandes', async (req, res) => {
  try {
    const viandes = await Viande.find({}).sort({ name: 1 });
    res.json({ data: viandes });
  } catch (error) {
    console.error('Get viandes error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/viandes', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const viande = new Viande(req.body);
    await viande.save();
    res.status(201).json(viande);
  } catch (error) {
    console.error('Create viande error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Drink routes
app.get('/api/drinks', async (req, res) => {
  try {
    const drinks = await Drink.find({}).sort({ name: 1 });
    res.json({ data: drinks });
  } catch (error) {
    console.error('Get drinks error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/drinks', authMiddleware, requireRole(['admin']), async (req, res) => {
  try {
    const drink = new Drink(req.body);
    await drink.save();
    res.status(201).json(drink);
  } catch (error) {
    console.error('Create drink error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Burgers routes - fetch from burgers collection
app.get('/api/burgers', async (req, res) => {
  try {
    // Connect to burgers collection directly
    const db = mongoose.connection.db;
    const burgers = await db.collection('burgers').find({}).sort({ name: 1 }).toArray();
    
    // Transform burgers data to match MenuItem format
    const transformedBurgers = burgers.map(burger => ({
      _id: burger._id,
      id: burger.id,
      name: burger.name,
      price: burger.price,
      menuPrice: burger.menuPrice,
      category: 'Burgers',
      description: `${burger.name} - Classic burger`,
      available: true,
      isActive: true,
      createdAt: new Date(),
      updatedAt: new Date()
    }));
    
    res.json({ data: transformedBurgers });
  } catch (error) {
    console.error('Get burgers error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Order routes
app.post('/api/orders', authMiddleware, async (req, res) => {
  try {
    const {
      items,
      tableNumber,
      customerName,
      customerPhone,
      orderType = 'dine-in',
      notes,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    // Calculate totals
    let totalAmount = 0;
    const processedItems = [];

    for (const item of items) {
      const menuItem = await MenuItem.findById(item.menuItem);
      if (!menuItem) {
        return res.status(400).json({ error: `Menu item ${item.menuItem} not found` });
      }

      const itemTotal = menuItem.price * item.quantity;
      totalAmount += itemTotal;

      processedItems.push({
        menuItem: menuItem._id,
        quantity: item.quantity,
        specialInstructions: item.specialInstructions,
        price: menuItem.price,
      });
    }

    const tax = totalAmount * 0.08; // 8% tax
    const finalTotal = totalAmount + tax;

    const order = new Order({
      items: processedItems,
      totalAmount,
      tax,
      finalTotal,
      tableNumber,
      customerName,
      customerPhone,
      orderType,
      notes,
    });

    await order.save();
    await order.populate('items.menuItem', 'name description price');

    res.status(201).json(order);
  } catch (error) {
    console.error('Create order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/orders', authMiddleware, async (req, res) => {
  try {
    const { status } = req.query;
    const query: any = {};
    
    if (status) {
      query.status = status;
    }

    const orders = await Order.find(query)
      .populate('items.menuItem', 'name description price')
      .sort({ createdAt: -1 });

    res.json(orders);
  } catch (error) {
    console.error('Get orders error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/orders/:id', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.menuItem', 'name description price');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Get order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.patch('/api/orders/:id/status', authMiddleware, requireRole(['admin', 'kitchen']), async (req, res) => {
  try {
    const { status } = req.body;
    const validStatuses = ['pending', 'confirmed', 'preparing', 'ready', 'completed', 'cancelled'];

    if (!validStatuses.includes(status)) {
      return res.status(400).json({ error: 'Invalid status' });
    }

    const order = await Order.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    ).populate('items.menuItem', 'name description price');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    res.json(order);
  } catch (error) {
    console.error('Update order status error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.post('/api/orders/:id/print', authMiddleware, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('items.menuItem', 'name description price');

    if (!order) {
      return res.status(404).json({ error: 'Order not found' });
    }

    // Here you would integrate with your printer service
    // For now, we'll just return success
    res.json({
      success: true,
      message: 'Order sent to printer successfully',
    });
  } catch (error) {
    console.error('Print order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// Error handling middleware
app.use((error: any, req: any, res: any, next: any) => {
  console.error('Unhandled error:', error);
  res.status(500).json({ error: 'Internal server error' });
});

// Kitchen Order routes
app.post('/api/kitchen-orders', async (req, res) => {
  try {
    console.log('Kitchen order request received:', JSON.stringify(req.body, null, 2));
    
    const {
      items,
      tableNumber,
      customerName,
      paymentMethod,
      cardAmount,
      cashAmount,
      notes,
    } = req.body;

    if (!items || items.length === 0) {
      return res.status(400).json({ error: 'Order must contain at least one item' });
    }

    // Calculate total amount
    let totalAmount = 0;
    const processedItems = [];

    for (const item of items) {
      console.log('Processing item:', item);
      
      // For simplified version, save menu item name instead of ObjectId
      const itemTotal = item.price * item.quantity;
      totalAmount += itemTotal;

      processedItems.push({
        menuItem: item.menuItem, // Keep as string (menu item name or ID)
        menuItemName: item.menuItemName || 'Unknown Item', // Add menu item name
        quantity: item.quantity,
        specialInstructions: item.specialInstructions,
        price: item.price,
        customizations: item.customizations,
      });
    }

    // Generate auto-increment order number
    const lastOrder = await KitchenOrder.findOne({}, {}, { sort: { orderNumber: -1 } });
    const orderNumber = lastOrder ? lastOrder.orderNumber + 1 : 1;
    
    console.log('Generated order number:', orderNumber);

    const kitchenOrder = new KitchenOrder({
      orderNumber,
      items: processedItems,
      totalAmount,
      tableNumber,
      customerName,
      paymentMethod: paymentMethod || 'cash', // Default to 'cash' if not provided
      cardAmount,
      cashAmount,
      notes,
      orderTime: new Date(),
    });

    console.log('Saving kitchen order...');
    await kitchenOrder.save();
    console.log('Kitchen order saved with orderNumber:', kitchenOrder.orderNumber);

    res.status(201).json(kitchenOrder);
  } catch (error) {
    console.error('Create kitchen order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

app.get('/api/kitchen-orders', async (req, res) => {
  try {
    const kitchenOrders = await KitchenOrder.find()
      .populate('items.menuItem', 'name description price')
      .sort({ orderNumber: -1 });

    res.json({
      success: true,
      data: kitchenOrders,
      count: kitchenOrders.length
    });
  } catch (error) {
    console.error('Get kitchen orders error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

app.get('/api/kitchen-orders/:id', async (req, res) => {
  try {
    const kitchenOrder = await KitchenOrder.findById(req.params.id)
      .populate('items.menuItem', 'name description price');

    if (!kitchenOrder) {
      return res.status(404).json({ 
        success: false,
        error: 'Kitchen order not found' 
      });
    }

    res.json({
      success: true,
      data: kitchenOrder
    });
  } catch (error) {
    console.error('Get kitchen order error:', error);
    res.status(500).json({ 
      success: false,
      error: 'Internal server error' 
    });
  }
});

// Update kitchen order
app.put('/api/kitchen-orders/:id', async (req, res) => {
  try {
    const { items, tableNumber, paymentMethod, notes } = req.body;
    
    console.log('Update kitchen order request:', req.body);

    const kitchenOrder = await KitchenOrder.findById(req.params.id);
    if (!kitchenOrder) {
      return res.status(404).json({ error: 'Kitchen order not found' });
    }

    // Update the order
    if (items) {
      kitchenOrder.items = items;
      // Recalculate total
      kitchenOrder.totalAmount = items.reduce((sum: number, item: any) => {
        return sum + (item.price * item.quantity);
      }, 0);
    }
    
    if (tableNumber !== undefined) kitchenOrder.tableNumber = tableNumber;
    if (paymentMethod) kitchenOrder.paymentMethod = paymentMethod;
    if (notes !== undefined) kitchenOrder.notes = notes;
    
    kitchenOrder.updatedAt = new Date();

    await kitchenOrder.save();
    
    console.log('Kitchen order updated successfully:', kitchenOrder.orderNumber);

    res.json({ 
      success: true, 
      message: 'Kitchen order updated successfully',
      data: kitchenOrder 
    });
  } catch (error) {
    console.error('Update kitchen order error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
});

// Start server
async function startServer() {
  try {
    await db.connect();
    await db.initializeData();
    
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`🚀 Server running on port ${PORT}`);
      console.log(`📊 API available at http://localhost:${PORT}/api`);
      console.log(`📱 Mobile API available at http://192.168.1.38:${PORT}/api`);
      console.log(`🏥 Health check at http://localhost:${PORT}/api/health`);
    });
  } catch (error) {
    console.error('Failed to start server:', error);
    process.exit(1);
  }
}

startServer();
