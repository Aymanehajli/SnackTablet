import React, { createContext, useContext, useState, ReactNode } from 'react';
import * as Print from 'expo-print';
import * as FileSystem from 'expo-file-system';
import { Platform } from 'react-native';

// Bluetooth implementation that works in both development and production
let BluetoothClassic: any = null;

// Try to import BluetoothClassic, but handle the case where it's not available
try {
  if (Platform.OS !== 'web') {
    BluetoothClassic = require('react-native-bluetooth-classic').default;
  }
} catch (error) {
  console.warn('BluetoothClassic not available in development environment:', error.message);
}

// Development mode mock for testing
const isDevelopment = __DEV__ || !BluetoothClassic;

if (isDevelopment) {
  console.log('🔧 Running in development mode - Bluetooth functionality will be mocked');
  
  // Mock Bluetooth implementation for development
  BluetoothClassic = {
    isBluetoothEnabled: async () => {
      console.log('🔧 Mock: Checking if Bluetooth is enabled');
      return true;
    },
    getBondedDevices: async () => {
      console.log('🔧 Mock: Getting bonded devices');
      return [
        { id: 'mock-tsp100-1', name: 'TSP100-F1785' },
        { id: 'mock-printer-2', name: 'Thermal Printer 001' },
        { id: 'mock-printer-3', name: 'Kitchen Printer Pro' },
      ];
    },
    startDiscovery: async () => {
      console.log('🔧 Mock: Starting device discovery');
      return [
        { id: 'mock-discovered-1', name: 'TSP100-F1785-Discovered' },
        { id: 'mock-discovered-2', name: 'New Thermal Printer' },
      ];
    },
    connectToDevice: async (deviceId: string) => {
      console.log(`🔧 Mock: Connecting to device ${deviceId}`);
      return { id: deviceId, name: `Connected ${deviceId}` };
    },
    disconnect: async () => {
      console.log('🔧 Mock: Disconnecting from device');
    },
    write: async (data: string) => {
      console.log('🔧 Mock: Sending data to printer:');
      console.log('📄 PRINT OUTPUT:');
      console.log('='.repeat(40));
      console.log(data);
      console.log('='.repeat(40));
    },
  };
}

interface PrinterState {
  isConnected: boolean;
  printerName: string | null;
  isPrinting: boolean;
  availableDevices: any[];
  isScanning: boolean;
}


interface PrinterContextType {
  state: PrinterState;
  scanForDevices: () => Promise<void>;
  connectPrinter: (deviceId: string) => Promise<void>;
  disconnectPrinter: () => Promise<void>;
  printTicket: (order: any) => Promise<void>;
  printTestPage: () => Promise<void>;
}

const PrinterContext = createContext<PrinterContextType | undefined>(undefined);

export const PrinterProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PrinterState>({
    isConnected: false,
    printerName: null,
    isPrinting: false,
    availableDevices: [],
    isScanning: false,
  });

  const scanForDevices = async () => {
    try {
      setState(prev => ({ ...prev, isScanning: true }));
      
      console.log('🔍 Starting Bluetooth device scan...');
      
      // Check if Bluetooth is enabled
      const isEnabled = await BluetoothClassic.isBluetoothEnabled();
      if (!isEnabled) {
        throw new Error('Le Bluetooth n\'est pas activé. Veuillez activer le Bluetooth dans les paramètres de votre appareil.');
      }

      console.log('✅ Bluetooth is enabled, scanning for devices...');

      // Get paired devices
      const pairedDevices = await BluetoothClassic.getBondedDevices();
      console.log(`📱 Found ${pairedDevices.length} paired devices`);
      
      // Start discovery for new devices
      const discoveredDevices = await BluetoothClassic.startDiscovery();
      console.log(`🔍 Found ${discoveredDevices.length} discovered devices`);
      
      // Combine paired and discovered devices
      const allDevices = [...pairedDevices, ...discoveredDevices];
      
      // Map devices to our format
      const mappedDevices = allDevices.map(device => ({ 
        id: device.id, 
        name: device.name || device.id 
      }));
      
      // Remove duplicates
      const uniqueDevices = mappedDevices.filter((device, index, self) => 
        index === self.findIndex(d => d.id === device.id)
      );
      
      setState(prev => ({
        ...prev,
        availableDevices: uniqueDevices,
        isScanning: false,
      }));
      
      console.log(`✅ Scan complete! Found ${uniqueDevices.length} unique devices:`, uniqueDevices);
    } catch (error) {
      console.error('❌ Failed to scan for devices:', error);
      setState(prev => ({ ...prev, isScanning: false }));
      throw error;
    }
  };

  const connectPrinter = async (deviceId: string) => {
    try {
      setState(prev => ({ ...prev, isPrinting: true }));
      
      if (!BluetoothClassic) {
        throw new Error('Fonctionnalité Bluetooth non disponible.');
      }
      
      // Connect to the device
      const device = await BluetoothClassic.connectToDevice(deviceId);
      
      // Get device info
      const deviceInfo = state.availableDevices.find(d => d.id === deviceId);
      
      setState(prev => ({
        ...prev,
        isConnected: true,
        printerName: deviceInfo?.name || deviceId,
        isPrinting: false,
      }));
      
      console.log('Connected to printer:', deviceInfo?.name || deviceId);
    } catch (error) {
      console.error('Failed to connect to printer:', error);
      setState(prev => ({ ...prev, isPrinting: false }));
      throw error;
    }
  };

  const disconnectPrinter = async () => {
    try {
      if (!BluetoothClassic) {
        throw new Error('Fonctionnalité Bluetooth non disponible.');
      }
      
      await BluetoothClassic.disconnect();
      setState(prev => ({
        ...prev,
        isConnected: false,
        printerName: null,
        isPrinting: false,
      }));
      console.log('Disconnected from printer');
    } catch (error) {
      console.error('Failed to disconnect printer:', error);
    }
  };

  const generateTicketHTML = (order: any) => {
    const formatTime = (date: Date) => {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true,
      });
    };

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      });
    };

    return `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>Kitchen Ticket</title>
          <style>
            body {
              font-family: 'Courier New', monospace;
              font-size: 12px;
              line-height: 1.4;
              margin: 0;
              padding: 10px;
              background: white;
              color: black;
            }
            .header {
              text-align: center;
              border-bottom: 2px solid black;
              padding-bottom: 10px;
              margin-bottom: 15px;
            }
            .restaurant-name {
              font-size: 18px;
              font-weight: bold;
              margin-bottom: 5px;
            }
            .ticket-title {
              font-size: 14px;
              font-weight: bold;
              letter-spacing: 2px;
            }
            .order-info {
              margin-bottom: 15px;
            }
            .info-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .info-label {
              font-weight: bold;
            }
            .divider {
              border-top: 1px solid black;
              margin: 15px 0;
            }
            .section-title {
              font-size: 14px;
              font-weight: bold;
              margin-bottom: 10px;
              text-align: center;
            }
            .order-item {
              margin-bottom: 10px;
              padding-bottom: 10px;
            }
            .item-header {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .item-name {
              font-weight: bold;
              font-size: 13px;
            }
            .item-quantity {
              font-weight: bold;
            }
            .special-instructions {
              background: #f0f0f0;
              padding: 5px;
              margin: 5px 0;
              font-weight: bold;
              border: 1px solid black;
            }
            .item-footer {
              display: flex;
              justify-content: space-between;
              font-size: 11px;
            }
            .total-section {
              border-top: 2px solid black;
              padding-top: 10px;
              margin-top: 15px;
            }
            .total-row {
              display: flex;
              justify-content: space-between;
              margin-bottom: 5px;
            }
            .final-total {
              font-weight: bold;
              font-size: 14px;
              border-top: 1px solid black;
              padding-top: 5px;
              margin-top: 10px;
            }
            .footer {
              text-align: center;
              margin-top: 20px;
              font-weight: bold;
            }
            .customization-details {
              background: #f8f9fa;
              padding: 8px;
              margin: 8px 0;
              border: 1px solid #dee2e6;
              font-family: 'Courier New', monospace;
              font-size: 11px;
            }
            .customization-header {
              font-weight: bold;
              margin-bottom: 4px;
              font-size: 12px;
            }
          </style>
        </head>
        <body>
          <div class="header">
            <div class="restaurant-name">LES QUATRE SAISONS</div>
            <div class="ticket-title">KITCHEN ORDER TICKET</div>
          </div>

          <div class="order-info">
            <div class="info-row">
              <span class="info-label">Kitchen Order #:</span>
              <span>${order.orderNumber || order.id}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Date:</span>
              <span>${formatDate(order.orderTime)}</span>
            </div>
            <div class="info-row">
              <span class="info-label">Time:</span>
              <span>${formatTime(order.orderTime)}</span>
            </div>
            ${order.tableNumber ? `
            <div class="info-row">
              <span class="info-label">Table:</span>
              <span>${order.tableNumber}</span>
            </div>
            ` : ''}
            ${order.customerName ? `
            <div class="info-row">
              <span class="info-label">Customer:</span>
              <span>${order.customerName}</span>
            </div>
            ` : ''}
          </div>

          <div class="divider"></div>

          <div class="section-title">ORDER ITEMS</div>
          
          ${order.items.map((item: any) => `
            <div class="order-item">
              <div class="item-header">
                <span class="item-name">${item.menuItem.name}</span>
                <span class="item-quantity">Qty: ${item.quantity}</span>
              </div>
              
              ${item.customizations ? `
                <div class="customization-details">
                  <div class="customization-header">📋 ORDER DETAILS:</div>
                  
                  ${item.customizations.size && item.customizations.meats ? `
                    <div>• Size: <strong>${item.customizations.size}</strong></div>
                    ${item.customizations.meats.length > 0 ? `
                      <div>• Meat: <strong>${item.customizations.meats.join(', ')}</strong></div>
                    ` : `
                      <div>• Meat: <strong>None</strong></div>
                    `}
                    <div>• Sauce: <strong>${item.customizations.sauces?.join(', ') || 'None'}</strong></div>
                    ${item.customizations.supplements && item.customizations.supplements.length > 0 ? `
                      <div>• Extras: <strong>${item.customizations.supplements.join(', ')}</strong></div>
                    ` : `
                      <div>• Extras: <strong>None</strong></div>
                    `}
                    ${item.customizations.combo ? `
                      <div style="color: #28a745; font-weight: bold;">• ✓ COMBO INCLUDED</div>
                      <div style="margin-left: 8px;">- Fries: <strong>${item.customizations.fries || 'Not selected'}</strong></div>
                      <div style="margin-left: 8px;">- Drink: <strong>${item.customizations.drink || 'Not selected'}</strong></div>
                    ` : `
                      <div style="color: #666; font-style: italic;">• Solo (No combo)</div>
                    `}
                  ` : ''}
                  
                  ${item.customizations.size && item.customizations.sauce && !item.customizations.meats ? `
                    <div>• Size: <strong>${item.customizations.size}</strong></div>
                    <div>• Sauce: <strong>${item.customizations.sauce}</strong></div>
                  ` : ''}
                  
                  ${item.customizations.meat && item.customizations.sauce && !item.customizations.meats ? `
                    <div>• Meat: <strong>${item.customizations.meat}</strong></div>
                    <div>• Sauce: <strong>${item.customizations.sauce}</strong></div>
                  ` : ''}
                  
                  ${item.customizations.option && item.customizations.sauce ? `
                    <div>• Option: <strong>${item.customizations.option === 'nuggets' ? '4 Nuggets' : 'Cheese'}</strong></div>
                    <div>• Sauce: <strong>${item.customizations.sauce}</strong></div>
                  ` : ''}
                  
                  ${item.customizations.sauces && item.customizations.salad ? `
                    ${item.customizations.sauces.length > 0 ? `
                      <div>• Sauces: <strong>${item.customizations.sauces.join(', ')}</strong></div>
                    ` : `
                      <div>• Sauces: <strong>None</strong></div>
                    `}
                    ${item.customizations.supplements && item.customizations.supplements.length > 0 ? `
                      <div>• Extras: <strong>${item.customizations.supplements.join(', ')}</strong></div>
                    ` : `
                      <div>• Extras: <strong>None</strong></div>
                    `}
                    <div>• Salad: <strong>${(() => {
                      if (!item.customizations.salad) return 'None';
                      const selectedSalad = Object.entries(item.customizations.salad)
                        .filter(([_, v]) => v)
                        .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
                      return selectedSalad.length > 0 ? selectedSalad.join(', ') : 'None';
                    })()}</strong></div>
                    ${item.customizations.menu ? `
                      <div style="color: #28a745; font-weight: bold;">• ✓ MENU INCLUDED</div>
                      <div style="margin-left: 8px;">- Fries: <strong>${item.customizations.fries || 'Not selected'}</strong></div>
                      <div style="margin-left: 8px;">- Drink: <strong>${item.customizations.drink || 'Not selected'}</strong></div>
                    ` : `
                      <div style="color: #666; font-style: italic;">• Solo (No menu)</div>
                    `}
                  ` : ''}
                  
                  ${item.customizations.bread ? `
                    ${item.customizations.sauces && item.customizations.sauces.length > 0 ? `
                      <div>• Sauces: <strong>${item.customizations.sauces.join(', ')}</strong></div>
                    ` : `
                      <div>• Sauces: <strong>None</strong></div>
                    `}
                    ${item.customizations.supplements && item.customizations.supplements.length > 0 ? `
                      <div>• Extras: <strong>${item.customizations.supplements.join(', ')}</strong></div>
                    ` : `
                      <div>• Extras: <strong>None</strong></div>
                    `}
                    <div>• Bread: <strong>${item.customizations.bread}</strong></div>
                    <div>• Salad: <strong>${(() => {
                      if (!item.customizations.salad) return 'None';
                      const selectedSalad = Object.entries(item.customizations.salad)
                        .filter(([_, v]) => v)
                        .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
                      return selectedSalad.length > 0 ? selectedSalad.join(', ') : 'None';
                    })()}</strong></div>
                    ${item.customizations.isMenu ? `
                      <div style="color: #28a745; font-weight: bold;">• ✓ MENU INCLUDED</div>
                      <div style="margin-left: 8px;">- Fries: <strong>${item.customizations.menuOptions?.fries || 'Not selected'}</strong></div>
                      <div style="margin-left: 8px;">- Drink: <strong>${item.customizations.menuOptions?.drink || 'Not selected'}</strong></div>
                    ` : `
                      <div style="color: #666; font-style: italic;">• Solo (No menu)</div>
                    `}
                  ` : ''}
                  
                  ${item.customizations.selectedDrink ? `
                    <div>• Drink: <strong>${item.customizations.selectedDrink}</strong></div>
                  ` : ''}
                  
                  ${item.customizations.specialRequest ? `
                    <div style="color: #e74c3c; font-style: italic; font-weight: bold;">• SPECIAL: <strong>${item.customizations.specialRequest}</strong></div>
                  ` : ''}
                </div>
              ` : ''}
              
              ${item.specialInstructions ? `
                <div class="special-instructions">
                  SPECIAL: ${item.specialInstructions}
                </div>
              ` : ''}
              <div class="item-footer">
                <span>$${item.menuItem.price.toFixed(2)} each</span>
                <span>Total: $${(item.menuItem.price * item.quantity).toFixed(2)}</span>
              </div>
            </div>
          `).join('')}

          <div class="total-section">
            <div class="total-row final-total">
              <span>TOTAL:</span>
              <span>$${order.totalAmount.toFixed(2)}</span>
            </div>
          </div>

          <div class="footer">
            <div>Please prepare this order</div>
            <div>Thank you!</div>
          </div>
        </body>
      </html>
    `;
  };

  const generateTicketText = (order: any) => {
    const formatTime = (date: Date) => {
      return date.toLocaleTimeString('en-US', {
        hour: '2-digit',
        minute: '2-digit',
      });
    };

    const formatDate = (date: Date) => {
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      });
    };

    let ticket = '';
    
    // Header
    ticket += 'LES QUATRE SAISONS\n';
    ticket += 'TICKET DE COMMANDE CUISINE\n';
    ticket += '========================\n\n';
    
    // Order Info
    ticket += `Commande Cuisine #: ${order.orderNumber || order.id}\n`;
    ticket += `Date: ${formatDate(order.orderTime)}\n`;
    ticket += `Heure: ${formatTime(order.orderTime)}\n`;
    
    if (order.tableNumber) {
      ticket += `Table: ${order.tableNumber}\n`;
    }
    if (order.customerName) {
      ticket += `Client: ${order.customerName}\n`;
    }
    
    ticket += '\n========================\n';
    ticket += 'ARTICLES DE LA COMMANDE\n';
    ticket += '========================\n\n';
    
    // Order Items
    order.items.forEach((item: any) => {
      const itemName = item.menuItemName || item.menuItem.name || 'Article Inconnu';
      ticket += `${itemName.toUpperCase()}\n`;
      ticket += `Qty: ${item.quantity} x $${item.menuItem.price.toFixed(2)} = $${(item.menuItem.price * item.quantity).toFixed(2)}\n`;
      
      // Customization Details
      if (item.customizations) {
        ticket += 'DÉTAILS:\n';
        
        // Taco Customization
        if (item.customizations.size && item.customizations.meats) {
          ticket += `  Size: ${item.customizations.size}\n`;
          if (item.customizations.meats.length > 0) {
            ticket += `  Meat: ${item.customizations.meats.join(', ')}\n`;
          }
          if (item.customizations.sauces && item.customizations.sauces.length > 0) {
            ticket += `  Sauces: ${item.customizations.sauces.join(', ')}\n`;
          }
          if (item.customizations.supplements && item.customizations.supplements.length > 0) {
            ticket += `  Supplements: ${item.customizations.supplements.join(', ')}\n`;
          }
          if (item.customizations.combo) {
            ticket += `  Combo: ${item.customizations.fries} + ${item.customizations.drink}\n`;
          }
        }
        
        // Other customization types...
        if (item.customizations.specialRequest) {
          ticket += `  Special: ${item.customizations.specialRequest}\n`;
        }
      }
      
      ticket += '\n';
    });
    
    // Total
    ticket += '========================\n';
    ticket += `TOTAL: $${order.totalAmount.toFixed(2)}\n`;
    ticket += '========================\n\n';
    
    // Footer
    ticket += 'Veuillez préparer cette commande\n';
    ticket += 'Merci !\n\n\n\n'; // Extra newlines for paper cutting
    
    return ticket;
  };

  const printTicket = async (order: any) => {
    if (!state.isConnected) {
      throw new Error('Aucune imprimante connectée');
    }

    setState(prev => ({ ...prev, isPrinting: true }));

    try {
      if (!BluetoothClassic) {
        throw new Error('Fonctionnalité Bluetooth non disponible.');
      }
      
      // Generate plain text ticket for Bluetooth printer
      const ticketText = generateTicketText(order);
      
      // Send to Bluetooth printer
      await BluetoothClassic.write(ticketText);
      
      console.log('Ticket sent to Bluetooth printer successfully');
    } catch (error) {
      console.error('Print failed:', error);
      throw error;
    } finally {
      setState(prev => ({ ...prev, isPrinting: false }));
    }
  };

  const printTestPage = async () => {
    if (!state.isConnected) {
      throw new Error('Aucune imprimante connectée');
    }

    setState(prev => ({ ...prev, isPrinting: true }));

    try {
      if (!BluetoothClassic) {
        throw new Error('Fonctionnalité Bluetooth non disponible.');
      }
      
      const testText = `
LES QUATRE SAISONS
BLUETOOTH PRINTER TEST
========================

Date: ${new Date().toLocaleDateString()}
Time: ${new Date().toLocaleTimeString()}

If you can read this, your printer is working correctly!

========================
Test completed successfully
========================

Thank you!




`; // Extra newlines for paper cutting
      
      await BluetoothClassic.write(testText);
      console.log('Test page sent to Bluetooth printer successfully');
    } catch (error) {
      console.error('Test print failed:', error);
      throw error;
    } finally {
      setState(prev => ({ ...prev, isPrinting: false }));
    }
  };

  return (
    <PrinterContext.Provider
      value={{
        state,
        scanForDevices,
        connectPrinter,
        disconnectPrinter,
        printTicket,
        printTestPage,
      }}
    >
      {children}
    </PrinterContext.Provider>
  );
};

export const usePrinter = () => {
  const context = useContext(PrinterContext);
  if (context === undefined) {
    throw new Error('usePrinter must be used within a PrinterProvider');
  }
  return context;
};
