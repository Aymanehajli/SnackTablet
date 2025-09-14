import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
  Alert,
  FlatList,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { usePrinter } from '../context/PrinterContext';
import { useTabletLayout } from '../hooks/useOrientation';

type PrinterSettingsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'PrinterSettings'>;

const PrinterSettingsScreen: React.FC = () => {
  const navigation = useNavigation<PrinterSettingsScreenNavigationProp>();
  const { state, scanForDevices, connectPrinter, disconnectPrinter, printTestPage } = usePrinter();
  const { isTablet, isTabletLandscape } = useTabletLayout();

  const handleScanDevices = async () => {
    try {
      await scanForDevices();
      Alert.alert(
        'Scan Complete', 
        `Found ${state.availableDevices.length} Bluetooth devices.\n\n${__DEV__ ? 'Note: Running in development mode - using mock devices for testing.' : 'Real Bluetooth devices found.'}`
      );
    } catch (error) {
      console.error('Scan error:', error);
      Alert.alert(
        'Scan Error', 
        error.message || 'Failed to scan for devices. Make sure Bluetooth is enabled and try again.'
      );
    }
  };

  const handleConnect = async (deviceId: string) => {
    try {
      await connectPrinter(deviceId);
      Alert.alert('Success', 'Connected to Bluetooth printer');
    } catch (error) {
      Alert.alert('Error', 'Failed to connect to printer');
    }
  };

  const handleDisconnect = async () => {
    try {
      await disconnectPrinter();
      Alert.alert('Disconnected', 'Printer disconnected');
    } catch (error) {
      Alert.alert('Error', 'Failed to disconnect printer');
    }
  };

  const handleTestPrint = async () => {
    try {
      await printTestPage();
      Alert.alert('Success', 'Test page sent to printer');
    } catch (error) {
      Alert.alert('Error', 'Failed to print test page');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Printer Settings</Text>
        <View style={styles.placeholder} />
      </View>

      <View style={[styles.content, isTabletLandscape && styles.contentLandscape]}>
        <View style={[styles.statusCard, isTabletLandscape && styles.statusCardTablet]}>
          <Text style={styles.statusTitle}>Printer Status</Text>
          <View style={styles.statusRow}>
            <Text style={styles.statusLabel}>Connection:</Text>
            <Text style={[
              styles.statusValue,
              state.isConnected ? styles.connected : styles.disconnected
            ]}>
              {state.isConnected ? 'Connected' : 'Disconnected'}
            </Text>
          </View>
          {state.printerName && (
            <View style={styles.statusRow}>
              <Text style={styles.statusLabel}>Printer:</Text>
              <Text style={styles.statusValue}>{state.printerName}</Text>
            </View>
          )}
          {__DEV__ && (
            <View style={styles.devModeIndicator}>
              <Text style={styles.devModeText}>🔧 Development Mode - Mock Bluetooth</Text>
            </View>
          )}
        </View>

        <View style={[styles.connectionCard, isTabletLandscape && styles.connectionCardTablet]}>
          <Text style={styles.cardTitle}>Bluetooth Devices</Text>
          
          <TouchableOpacity
            style={styles.scanButton}
            onPress={handleScanDevices}
            disabled={state.isScanning}
          >
            <Text style={styles.buttonText}>
              {state.isScanning ? 'Scanning...' : 'Scan for Devices'}
            </Text>
          </TouchableOpacity>
          
          {state.availableDevices.length > 0 && (
            <View style={styles.devicesList}>
              <Text style={styles.devicesTitle}>Available Devices:</Text>
              <FlatList
                data={state.availableDevices}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.deviceItem}
                    onPress={() => handleConnect(item.id)}
                    disabled={state.isConnected}
                  >
                    <Text style={styles.deviceName}>{item.name || item.id}</Text>
                    <Text style={styles.deviceId}>{item.id}</Text>
                    {item.name && item.name.includes('TSP100') && (
                      <Text style={styles.deviceType}>📄 Thermal Printer</Text>
                    )}
                  </TouchableOpacity>
                )}
                style={styles.devicesFlatList}
              />
            </View>
          )}
          
          {state.availableDevices.length === 0 && !state.isScanning && (
            <View style={styles.noDevicesContainer}>
              <Text style={styles.noDevicesText}>No Bluetooth devices found</Text>
              <Text style={styles.noDevicesSubtext}>
                Make sure your printer is turned on and in pairing mode
              </Text>
            </View>
          )}
          
          {state.isConnected && (
            <TouchableOpacity
              style={styles.disconnectButton}
              onPress={handleDisconnect}
            >
              <Text style={styles.buttonText}>Disconnect</Text>
            </TouchableOpacity>
          )}
        </View>

        {state.isConnected && (
          <View style={[styles.testCard, isTabletLandscape && styles.testCardTablet]}>
            <Text style={styles.cardTitle}>Test Printer</Text>
            <Text style={styles.testDescription}>
              Send a test page to verify the printer is working correctly.
            </Text>
            <TouchableOpacity
              style={styles.testButton}
              onPress={handleTestPrint}
              disabled={state.isPrinting}
            >
              <Text style={styles.buttonText}>
                {state.isPrinting ? 'Printing...' : 'Print Test Page'}
              </Text>
            </TouchableOpacity>
          </View>
        )}

        <View style={[styles.instructionsCard, isTabletLandscape && styles.instructionsCardTablet]}>
          <Text style={styles.cardTitle}>Setup Instructions</Text>
          <Text style={styles.instructionText}>
            1. Turn on your Bluetooth thermal printer
          </Text>
          <Text style={styles.instructionText}>
            2. Make sure it's in pairing mode
          </Text>
          <Text style={styles.instructionText}>
            3. Enter the printer name above
          </Text>
          <Text style={styles.instructionText}>
            4. Tap "Connect" to pair
          </Text>
          <Text style={styles.instructionText}>
            5. Test with "Print Test Page"
          </Text>
        </View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  backButton: {
    paddingVertical: 5,
  },
  backButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  placeholder: {
    width: 60,
  },
  content: {
    padding: 20,
  },
  statusCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
  },
  statusTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
    textAlign: 'center',
  },
  statusRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  statusLabel: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  statusValue: {
    fontSize: 16,
    fontWeight: '600',
  },
  connected: {
    color: '#000000',
  },
  disconnected: {
    color: '#666666',
  },
  devModeIndicator: {
    marginTop: 10,
    padding: 8,
    backgroundColor: '#fff3cd',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#ffeaa7',
  },
  devModeText: {
    fontSize: 12,
    color: '#856404',
    textAlign: 'center',
    fontWeight: '500',
  },
  connectionCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
    textAlign: 'center',
  },
  input: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 15,
    backgroundColor: '#ffffff',
    color: '#000000',
  },
  scanButton: {
    backgroundColor: '#000000',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 15,
  },
  devicesList: {
    marginTop: 15,
  },
  devicesTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 10,
  },
  devicesFlatList: {
    maxHeight: 200,
  },
  deviceItem: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 12,
    marginBottom: 8,
  },
  deviceName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
  deviceId: {
    fontSize: 12,
    color: '#666666',
    marginTop: 4,
  },
  deviceType: {
    fontSize: 12,
    color: '#000000',
    marginTop: 2,
    fontWeight: 'bold',
  },
  noDevicesContainer: {
    padding: 20,
    alignItems: 'center',
    backgroundColor: '#f8f9fa',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  noDevicesText: {
    fontSize: 16,
    color: '#666666',
    fontWeight: '500',
    marginBottom: 8,
  },
  noDevicesSubtext: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 20,
  },
  disconnectButton: {
    backgroundColor: '#666666',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  testCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
  },
  testDescription: {
    fontSize: 14,
    color: '#000000',
    marginBottom: 15,
    lineHeight: 20,
  },
  testButton: {
    backgroundColor: '#000000',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  instructionsCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 20,
  },
  instructionText: {
    fontSize: 14,
    color: '#000000',
    marginBottom: 8,
    lineHeight: 20,
  },
  buttonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  // Tablet-specific styles
  contentLandscape: {
    flexDirection: 'row',
    flexWrap: 'wrap',
  },
  statusCardTablet: {
    width: '48%',
    marginRight: '2%',
  },
  connectionCardTablet: {
    width: '48%',
    marginLeft: '2%',
  },
  testCardTablet: {
    width: '100%',
    marginTop: 20,
  },
  instructionsCardTablet: {
    width: '100%',
    marginTop: 20,
  },
});

export default PrinterSettingsScreen;
