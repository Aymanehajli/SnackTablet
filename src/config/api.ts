import { Platform } from 'react-native';

// Get the current network IP (you can update this if your IP changes)
const getNetworkIP = () => {
  // Update this IP address if your computer's IP changes
  // You can find your IP by running: ifconfig | grep "inet " | grep -v 127.0.0.1
  return '192.168.1.38';
};

// API Configuration
export const getApiBaseUrl = () => {
  // For development on physical devices (Expo Go), use network IP
  if (__DEV__ && Platform.OS !== 'web') {
    return `http://${getNetworkIP()}:3000/api`;
  }
  
  // For web/simulator development, use localhost
  if (__DEV__) {
    return 'http://localhost:3000/api';
  }
  
  // For production, use your actual server URL
  return 'https://your-production-server.com/api';
};

// Export the network IP for debugging
export const getNetworkIPAddress = getNetworkIP;

export const config = {
  MONGODB_URI: 'mongodb+srv://hajliaymane:4SAISONS@snack.wgral6o.mongodb.net/',
  JWT_SECRET: 'aymane123',
  NODE_ENV: 'development',
  PORT: 3000,
  API_BASE_URL: getApiBaseUrl(),
};
