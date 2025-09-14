import mongoose from 'mongoose';
import { config } from '../config/database';

class Database {
  private static instance: Database;
  private isConnected: boolean = false;

  private constructor() {}

  public static getInstance(): Database {
    if (!Database.instance) {
      Database.instance = new Database();
    }
    return Database.instance;
  }

  public async connect(): Promise<void> {
    if (this.isConnected) {
      console.log('Database already connected');
      return;
    }

    try {
      await mongoose.connect(config.MONGODB_URI, {
        dbName: 'test',
      });

      this.isConnected = true;
      console.log('✅ Connected to MongoDB successfully');

      // Handle connection events
      mongoose.connection.on('error', (error) => {
        console.error('❌ MongoDB connection error:', error);
        this.isConnected = false;
      });

      mongoose.connection.on('disconnected', () => {
        console.log('⚠️ MongoDB disconnected');
        this.isConnected = false;
      });

      mongoose.connection.on('reconnected', () => {
        console.log('✅ MongoDB reconnected');
        this.isConnected = true;
      });

    } catch (error) {
      console.error('❌ Failed to connect to MongoDB:', error);
      this.isConnected = false;
      throw error;
    }
  }

  public async disconnect(): Promise<void> {
    if (!this.isConnected) {
      return;
    }

    try {
      await mongoose.disconnect();
      this.isConnected = false;
      console.log('✅ Disconnected from MongoDB');
    } catch (error) {
      console.error('❌ Error disconnecting from MongoDB:', error);
      throw error;
    }
  }

  public getConnectionStatus(): boolean {
    return this.isConnected;
  }

  public async initializeData(): Promise<void> {
    try {
      const { User, Sauce, Supplement, Viande, Drink } = await import('../models');
      
      // Don't initialize categories and menu items - use existing data from database
      console.log('✅ Using existing data from database');

      // Initialize default admin user
      const bcrypt = await import('bcryptjs');
      const adminUser = {
        username: 'admin',
        password: await bcrypt.hash('admin123', 10),
        role: 'admin' as const,
      };

      await User.findOneAndUpdate(
        { username: adminUser.username },
        adminUser,
        { upsert: true, new: true }
      );

      // Initialize sample data for customization options
      const sampleSauces = [
        { name: 'Ketchup', price: 0 },
        { name: 'Mayonnaise', price: 0 },
        { name: 'Mustard', price: 0 },
        { name: 'BBQ Sauce', price: 0 },
        { name: 'Hot Sauce', price: 0 },
        { name: 'Ranch', price: 0 },
        { name: 'Buffalo Sauce', price: 0 },
        { name: 'Honey Mustard', price: 0 },
      ];

      const sampleSupplements = [
        { name: 'Extra Cheese', price: 1.00 },
        { name: 'Avocado', price: 1.50 },
        { name: 'Jalapeños', price: 0.50 },
        { name: 'Onions', price: 0.50 },
        { name: 'Cilantro', price: 0.50 },
        { name: 'Lime', price: 0.25 },
        { name: 'Lettuce', price: 0.50 },
        { name: 'Tomatoes', price: 0.75 },
        { name: 'Bacon', price: 1.50 },
        { name: 'Pickles', price: 0.50 },
      ];

      const sampleViandes = [
        { name: 'Chicken' },
        { name: 'Beef' },
        { name: 'Pork' },
        { name: 'Lamb' },
        { name: 'Fish' },
        { name: 'Turkey' },
        { name: 'Vegetarian' },
      ];

      const sampleDrinks = [
        { name: 'Coca-Cola', price: 2.50 },
        { name: 'Pepsi', price: 2.50 },
        { name: 'Sprite', price: 2.50 },
        { name: 'Fanta', price: 2.50 },
        { name: 'Water', price: 1.50 },
        { name: 'Orange Juice', price: 3.00 },
        { name: 'Apple Juice', price: 3.00 },
        { name: 'Coffee', price: 2.00 },
        { name: 'Tea', price: 2.00 },
      ];

      // Insert sample data - always try to insert, ignore duplicates
      try {
        await Sauce.insertMany(sampleSauces, { ordered: false });
        console.log('✅ Initialized sample sauces');
      } catch (error) {
        console.log('ℹ️ Sauces already exist or error inserting:', error.message);
      }

      try {
        await Supplement.insertMany(sampleSupplements, { ordered: false });
        console.log('✅ Initialized sample supplements');
      } catch (error) {
        console.log('ℹ️ Supplements already exist or error inserting:', error.message);
      }

      // Don't insert sample viandes - use existing data from database
      const viandeCount = await Viande.countDocuments();
      console.log(`ℹ️ Using existing ${viandeCount} viandes from database`);

      try {
        await Drink.insertMany(sampleDrinks, { ordered: false });
        console.log('✅ Initialized sample drinks');
      } catch (error) {
        console.log('ℹ️ Drinks already exist or error inserting:', error.message);
      }

      console.log('✅ Database connected - using existing data');
    } catch (error) {
      console.error('❌ Error initializing database:', error);
      throw error;
    }
  }
}

export default Database;
