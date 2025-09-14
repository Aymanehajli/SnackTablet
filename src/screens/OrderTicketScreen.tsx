import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  ScrollView,
  TouchableOpacity,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, Order } from '../types';

type OrderTicketScreenNavigationProp = StackNavigationProp<RootStackParamList, 'OrderTicket'>;
type OrderTicketScreenRouteProp = RouteProp<RootStackParamList, 'OrderTicket'>;

const OrderTicketScreen: React.FC = () => {
  const navigation = useNavigation<OrderTicketScreenNavigationProp>();
  const route = useRoute<OrderTicketScreenRouteProp>();
  const { order } = route.params;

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

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.navigate('Home')}
        >
          <Text style={styles.backButtonText}>← Home</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Kitchen Ticket</Text>
        <View style={styles.placeholder} />
      </View>

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.ticket}>
          {/* Header */}
          <View style={styles.ticketHeader}>
            <Text style={styles.restaurantName}>Les Quatre Saisons</Text>
            <Text style={styles.ticketTitle}>KITCHEN ORDER TICKET</Text>
            <View style={styles.divider} />
          </View>

          {/* Order Info */}
          <View style={styles.orderInfo}>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Kitchen Order #:</Text>
              <Text style={styles.infoValue}>{order.orderNumber || order.id}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Date:</Text>
              <Text style={styles.infoValue}>{formatDate(order.orderTime)}</Text>
            </View>
            <View style={styles.infoRow}>
              <Text style={styles.infoLabel}>Time:</Text>
              <Text style={styles.infoValue}>{formatTime(order.orderTime)}</Text>
            </View>
            {order.tableNumber && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Table:</Text>
                <Text style={styles.infoValue}>{order.tableNumber}</Text>
              </View>
            )}
            {order.customerName && (
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>Customer:</Text>
                <Text style={styles.infoValue}>{order.customerName}</Text>
              </View>
            )}
          </View>

          <View style={styles.divider} />

          {/* Order Items */}
          <View style={styles.itemsSection}>
            <Text style={styles.sectionTitle}>ORDER ITEMS</Text>
            {order.items.map((item, index) => (
              <View key={item.menuItem.id} style={styles.orderItem}>
                <View style={styles.itemHeader}>
                  <Text style={styles.itemName}>{item.menuItem.name}</Text>
                  <Text style={styles.itemQuantity}>Qty: {item.quantity}</Text>
                </View>
                
                {/* Kitchen Order Details */}
                {item.customizations && (
                  <View style={styles.customizationDetails}>
                    <Text style={styles.customizationHeader}>📋 ORDER DETAILS:</Text>
                    
                    {/* Taco Customization Details */}
                    {item.customizations.size && item.customizations.meats && (
                      <>
                        <Text style={styles.customizationItem}>• Size: <Text style={styles.customizationValue}>{item.customizations.size}</Text></Text>
                        {item.customizations.meats.length > 0 ? (
                          <Text style={styles.customizationItem}>• Meat: <Text style={styles.customizationValue}>{item.customizations.meats.join(', ')}</Text></Text>
                        ) : (
                          <Text style={styles.customizationItem}>• Meat: <Text style={styles.customizationValue}>None</Text></Text>
                        )}
                        <Text style={styles.customizationItem}>• Sauce: <Text style={styles.customizationValue}>{item.customizations.sauces?.join(', ') || 'None'}</Text></Text>
                        {item.customizations.supplements && item.customizations.supplements.length > 0 ? (
                          <Text style={styles.customizationItem}>• Extras: <Text style={styles.customizationValue}>{item.customizations.supplements.join(', ')}</Text></Text>
                        ) : (
                          <Text style={styles.customizationItem}>• Extras: <Text style={styles.customizationValue}>None</Text></Text>
                        )}
                        {item.customizations.combo ? (
                          <View>
                            <Text style={styles.comboIncluded}>• ✓ COMBO INCLUDED</Text>
                            <Text style={styles.comboDetail}>  - Fries: <Text style={styles.customizationValue}>{item.customizations.fries || 'Not selected'}</Text></Text>
                            <Text style={styles.comboDetail}>  - Drink: <Text style={styles.customizationValue}>{item.customizations.drink || 'Not selected'}</Text></Text>
                          </View>
                        ) : (
                          <Text style={styles.soloItem}>• Solo (No combo)</Text>
                        )}
                      </>
                    )}
                    
                    {/* Frites Customization Details */}
                    {item.customizations.size && item.customizations.sauce && !item.customizations.meats && (
                      <>
                        <Text style={styles.customizationItem}>• Size: <Text style={styles.customizationValue}>{item.customizations.size}</Text></Text>
                        <Text style={styles.customizationItem}>• Sauce: <Text style={styles.customizationValue}>{item.customizations.sauce}</Text></Text>
                      </>
                    )}
                    
                    {/* Gratin Customization Details */}
                    {item.customizations.meat && item.customizations.sauce && !item.customizations.meats && (
                      <>
                        <Text style={styles.customizationItem}>• Meat: <Text style={styles.customizationValue}>{item.customizations.meat}</Text></Text>
                        <Text style={styles.customizationItem}>• Sauce: <Text style={styles.customizationValue}>{item.customizations.sauce}</Text></Text>
                      </>
                    )}
                    
                    {/* Kid Customization Details */}
                    {item.customizations.option && item.customizations.sauce && (
                      <>
                        <Text style={styles.customizationItem}>• Option: <Text style={styles.customizationValue}>{item.customizations.option === 'nuggets' ? '4 Nuggets' : 'Cheese'}</Text></Text>
                        <Text style={styles.customizationItem}>• Sauce: <Text style={styles.customizationValue}>{item.customizations.sauce}</Text></Text>
                      </>
                    )}
                    
                    {/* Tex-Mex Customization Details */}
                    {item.customizations.size && item.customizations.sauce && !item.customizations.meats && !item.customizations.meat && !item.customizations.option && (
                      <>
                        <Text style={styles.customizationItem}>• Size: <Text style={styles.customizationValue}>{item.customizations.size}</Text></Text>
                        <Text style={styles.customizationItem}>• Sauce: <Text style={styles.customizationValue}>{item.customizations.sauce}</Text></Text>
                      </>
                    )}
                    
                    {/* Burger/Smash/Naan Customization Details */}
                    {item.customizations.sauces && item.customizations.salad && (
                      <>
                        {item.customizations.sauces.length > 0 ? (
                          <Text style={styles.customizationItem}>• Sauces: <Text style={styles.customizationValue}>{item.customizations.sauces.join(', ')}</Text></Text>
                        ) : (
                          <Text style={styles.customizationItem}>• Sauces: <Text style={styles.customizationValue}>None</Text></Text>
                        )}
                        {item.customizations.supplements && item.customizations.supplements.length > 0 ? (
                          <Text style={styles.customizationItem}>• Extras: <Text style={styles.customizationValue}>{item.customizations.supplements.join(', ')}</Text></Text>
                        ) : (
                          <Text style={styles.customizationItem}>• Extras: <Text style={styles.customizationValue}>None</Text></Text>
                        )}
                        <Text style={styles.customizationItem}>• Salad: <Text style={styles.customizationValue}>{(() => {
                          if (!item.customizations.salad) return 'None';
                          const selectedSalad = Object.entries(item.customizations.salad)
                            .filter(([_, v]) => v)
                            .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
                          return selectedSalad.length > 0 ? selectedSalad.join(', ') : 'None';
                        })()}</Text></Text>
                        {item.customizations.menu ? (
                          <View>
                            <Text style={styles.comboIncluded}>• ✓ MENU INCLUDED</Text>
                            <Text style={styles.comboDetail}>  - Fries: <Text style={styles.customizationValue}>{item.customizations.fries || 'Not selected'}</Text></Text>
                            <Text style={styles.comboDetail}>  - Drink: <Text style={styles.customizationValue}>{item.customizations.drink || 'Not selected'}</Text></Text>
                          </View>
                        ) : (
                          <Text style={styles.soloItem}>• Solo (No menu)</Text>
                        )}
                      </>
                    )}
                    
                    {/* Sandwish Customization Details */}
                    {item.customizations.bread && (
                      <>
                        {item.customizations.sauces && item.customizations.sauces.length > 0 ? (
                          <Text style={styles.customizationItem}>• Sauces: <Text style={styles.customizationValue}>{item.customizations.sauces.join(', ')}</Text></Text>
                        ) : (
                          <Text style={styles.customizationItem}>• Sauces: <Text style={styles.customizationValue}>None</Text></Text>
                        )}
                        {item.customizations.supplements && item.customizations.supplements.length > 0 ? (
                          <Text style={styles.customizationItem}>• Extras: <Text style={styles.customizationValue}>{item.customizations.supplements.join(', ')}</Text></Text>
                        ) : (
                          <Text style={styles.customizationItem}>• Extras: <Text style={styles.customizationValue}>None</Text></Text>
                        )}
                        <Text style={styles.customizationItem}>• Bread: <Text style={styles.customizationValue}>{item.customizations.bread}</Text></Text>
                        <Text style={styles.customizationItem}>• Salad: <Text style={styles.customizationValue}>{(() => {
                          if (!item.customizations.salad) return 'None';
                          const selectedSalad = Object.entries(item.customizations.salad)
                            .filter(([_, v]) => v)
                            .map(([k]) => k.charAt(0).toUpperCase() + k.slice(1));
                          return selectedSalad.length > 0 ? selectedSalad.join(', ') : 'None';
                        })()}</Text></Text>
                        {item.customizations.isMenu ? (
                          <View>
                            <Text style={styles.comboIncluded}>• ✓ MENU INCLUDED</Text>
                            <Text style={styles.comboDetail}>  - Fries: <Text style={styles.customizationValue}>{item.customizations.menuOptions?.fries || 'Not selected'}</Text></Text>
                            <Text style={styles.comboDetail}>  - Drink: <Text style={styles.customizationValue}>{item.customizations.menuOptions?.drink || 'Not selected'}</Text></Text>
                          </View>
                        ) : (
                          <Text style={styles.soloItem}>• Solo (No menu)</Text>
                        )}
                      </>
                    )}
                    
                    {/* Drink Customization Details */}
                    {item.customizations.selectedDrink && (
                      <Text style={styles.customizationItem}>• Drink: <Text style={styles.customizationValue}>{item.customizations.selectedDrink}</Text></Text>
                    )}
                    
                    {/* Special Request for all types */}
                    {item.customizations.specialRequest && (
                      <Text style={styles.specialRequest}>• SPECIAL: <Text style={styles.customizationValue}>{item.customizations.specialRequest}</Text></Text>
                    )}
                  </View>
                )}
                
                {item.specialInstructions && (
                  <Text style={styles.specialInstructions}>
                    SPECIAL: {item.specialInstructions}
                  </Text>
                )}
                <View style={styles.itemFooter}>
                  <Text style={styles.itemPrice}>${item.menuItem.price.toFixed(2)} each</Text>
                  <Text style={styles.itemTotal}>
                    Total: ${(item.menuItem.price * item.quantity).toFixed(2)}
                  </Text>
                </View>
                {index < order.items.length - 1 && <View style={styles.itemDivider} />}
              </View>
            ))}
          </View>

          <View style={styles.divider} />

          {/* Total */}
          <View style={styles.totalSection}>
            <View style={styles.finalTotalRow}>
              <Text style={styles.finalTotalLabel}>TOTAL:</Text>
              <Text style={styles.finalTotalValue}>${order.totalAmount.toFixed(2)}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          {/* Footer */}
          <View style={styles.ticketFooter}>
            <Text style={styles.footerText}>Please prepare this order</Text>
            <Text style={styles.footerText}>Thank you!</Text>
          </View>
        </View>

        <View style={styles.actions}>
          <TouchableOpacity
            style={styles.actionButton}
            onPress={() => navigation.navigate('Menu')}
          >
            <Text style={styles.actionButtonText}>New Order</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8f9fa',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#fff',
    borderBottomWidth: 1,
    borderBottomColor: '#e9ecef',
  },
  backButton: {
    paddingVertical: 5,
  },
  backButtonText: {
    fontSize: 16,
    color: '#3498db',
    fontWeight: '600',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  placeholder: {
    width: 60,
  },
  scrollContent: {
    padding: 20,
  },
  ticket: {
    backgroundColor: '#fff',
    borderRadius: 12,
    padding: 25,
    elevation: 3,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  ticketHeader: {
    alignItems: 'center',
    marginBottom: 25,
  },
  restaurantName: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 8,
  },
  ticketTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#7f8c8d',
    letterSpacing: 1,
  },
  divider: {
    height: 2,
    backgroundColor: '#e9ecef',
    marginVertical: 20,
  },
  orderInfo: {
    marginBottom: 15,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '500',
  },
  infoValue: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '600',
  },
  statusText: {
    color: '#27ae60',
  },
  itemsSection: {
    marginBottom: 15,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 20,
    letterSpacing: 0.5,
  },
  orderItem: {
    marginBottom: 20,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 18,
    fontWeight: '600',
    color: '#2c3e50',
    flex: 1,
  },
  itemQuantity: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '500',
  },
  specialInstructions: {
    fontSize: 14,
    color: '#e74c3c',
    fontWeight: 'bold',
    marginBottom: 10,
    backgroundColor: '#ffe6e6',
    padding: 8,
    borderRadius: 4,
  },
  itemFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 14,
    color: '#6c757d',
  },
  itemTotal: {
    fontSize: 16,
    fontWeight: '600',
    color: '#e74c3c',
  },
  itemDivider: {
    height: 1,
    backgroundColor: '#f8f9fa',
    marginTop: 15,
  },
  totalSection: {
    marginBottom: 15,
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  totalLabel: {
    fontSize: 16,
    color: '#6c757d',
    fontWeight: '500',
  },
  totalValue: {
    fontSize: 16,
    color: '#2c3e50',
    fontWeight: '600',
  },
  finalTotalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 15,
    paddingTop: 15,
    borderTopWidth: 2,
    borderTopColor: '#e9ecef',
  },
  finalTotalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#2c3e50',
  },
  finalTotalValue: {
    fontSize: 22,
    fontWeight: 'bold',
    color: '#e74c3c',
  },
  ticketFooter: {
    alignItems: 'center',
    marginTop: 15,
  },
  footerText: {
    fontSize: 16,
    color: '#6c757d',
    textAlign: 'center',
    marginBottom: 8,
    fontWeight: '500',
  },
  actions: {
    marginTop: 20,
  },
  actionButton: {
    backgroundColor: '#3498db',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
  },
  actionButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  customizationDetails: {
    backgroundColor: '#f8f9fa',
    padding: 8,
    margin: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  customizationHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#2c3e50',
    marginBottom: 4,
  },
  customizationItem: {
    fontSize: 12,
    color: '#2c3e50',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  customizationValue: {
    fontWeight: 'bold',
  },
  comboIncluded: {
    fontSize: 12,
    color: '#27ae60',
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  comboDetail: {
    fontSize: 12,
    color: '#2c3e50',
    fontFamily: 'monospace',
    marginLeft: 8,
    marginBottom: 2,
  },
  soloItem: {
    fontSize: 12,
    color: '#6c757d',
    fontStyle: 'italic',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  specialRequest: {
    fontSize: 12,
    color: '#e74c3c',
    fontStyle: 'italic',
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
});

export default OrderTicketScreen;
