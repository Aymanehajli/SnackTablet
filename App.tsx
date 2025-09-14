import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { StatusBar } from 'expo-status-bar';
import { CartProvider } from './src/context/CartContext';
import { PrinterProvider } from './src/context/PrinterContext';
import { DatabaseProvider } from './src/context/DatabaseContext';
import { RootStackParamList } from './src/types';

// Import screens
import HomeScreen from './src/screens/HomeScreen';
import MenuScreen from './src/screens/MenuScreen';
import CartScreen from './src/screens/CartScreen';
import OrderTicketScreen from './src/screens/OrderTicketScreen';
import ItemDetailsScreen from './src/screens/ItemDetailsScreen';
import PrinterSettingsScreen from './src/screens/PrinterSettingsScreen';
import OrdersScreen from './src/screens/OrdersScreen';
import OrderDetailsScreen from './src/screens/OrderDetailsScreen';

const Stack = createStackNavigator<RootStackParamList>();

export default function App() {
  return (
    <DatabaseProvider>
      <CartProvider>
        <PrinterProvider>
          <NavigationContainer>
            <StatusBar style="dark" />
            <Stack.Navigator
              id="MainStack"
              initialRouteName="Home"
              screenOptions={{
                headerShown: false,
              }}
            >
              <Stack.Screen name="Home" component={HomeScreen} />
              <Stack.Screen name="Menu" component={MenuScreen} />
              <Stack.Screen name="Cart" component={CartScreen} />
              <Stack.Screen name="OrderTicket" component={OrderTicketScreen} />
              <Stack.Screen name="ItemDetails" component={ItemDetailsScreen} />
              <Stack.Screen name="PrinterSettings" component={PrinterSettingsScreen} />
              <Stack.Screen name="Orders" component={OrdersScreen} />
              <Stack.Screen name="OrderDetails" component={OrderDetailsScreen} />
            </Stack.Navigator>
          </NavigationContainer>
        </PrinterProvider>
      </CartProvider>
    </DatabaseProvider>
  );
}
