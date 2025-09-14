# SnackTablet Restaurant App

A modern, cross-platform restaurant ordering application built with React Native and Expo that works on both Android and iOS.

## Features

- **Menu Browsing**: Browse menu items by categories (Appetizers, Main Courses, Desserts, Beverages, Salads)
- **Item Details**: View detailed information about each menu item including dietary restrictions
- **Shopping Cart**: Add items to cart with quantity control and special instructions
- **Order Management**: Place orders with optional table number and customer name
- **Order Tickets**: Generate printable order tickets for the kitchen
- **Modern UI**: Clean, intuitive interface with restaurant-themed design

## Screens

1. **Home Screen**: Welcome screen with category shortcuts and navigation
2. **Menu Screen**: Full menu with search and category filtering
3. **Item Details Screen**: Detailed view of individual menu items
4. **Cart Screen**: Shopping cart with quantity controls and order summary
5. **Order Ticket Screen**: Generated ticket for kitchen staff

## Technology Stack

- **React Native**: Cross-platform mobile development
- **Expo**: Development platform and build tools
- **TypeScript**: Type-safe JavaScript
- **React Navigation**: Screen navigation
- **Context API**: State management for cart

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Android Studio (for Android development)
- Xcode (for iOS development, macOS only)

### Installation

1. Clone the repository:
   ```bash
   git clone <repository-url>
   cd snacktablet
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the development server:
   ```bash
   npm start
   ```

### Running on Devices

#### Android
```bash
npm run android
```

#### iOS
```bash
npm run ios
```

#### Web (for testing)
```bash
npm run web
```

## Project Structure

```
src/
├── components/          # Reusable UI components
├── context/            # React Context for state management
│   └── CartContext.tsx # Cart state management
├── data/               # Static data
│   └── menuData.ts    # Menu items and categories
├── screens/            # App screens
│   ├── HomeScreen.tsx
│   ├── MenuScreen.tsx
│   ├── CartScreen.tsx
│   ├── OrderTicketScreen.tsx
│   └── ItemDetailsScreen.tsx
├── types/              # TypeScript type definitions
│   └── index.ts
└── utils/              # Utility functions
```

## Key Features Implementation

### Cart Management
- Add/remove items
- Quantity control
- Special instructions
- Total calculation
- Order generation

### Menu System
- Category-based organization
- Search functionality
- Dietary information display
- Price display

### Order Tickets
- Professional ticket format
- Order details
- Customer information
- Total with tax calculation

## Customization

### Adding New Menu Items
Edit `src/data/menuData.ts` to add new menu items:

```typescript
{
  id: 'unique-id',
  name: 'Item Name',
  description: 'Item description',
  price: 12.99,
  category: 'mains',
  isVegetarian: false,
  isVegan: false,
  isGlutenFree: true,
}
```

### Adding New Categories
Add new categories to the `categories` array in `src/data/menuData.ts`:

```typescript
{
  id: 'category-id',
  name: 'Category Name',
  icon: '🍽️',
  color: '#FF6B6B',
}
```

## Building for Production

### Android APK
```bash
expo build:android
```

### iOS App
```bash
expo build:ios
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is licensed under the MIT License.

## Support

For support and questions, please open an issue in the repository.
# SnackTablet
