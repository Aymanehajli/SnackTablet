import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  TextInput,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList, CartItem } from '../types';
import { useCart } from '../context/CartContext';
import { usePrinter } from '../context/PrinterContext';
import { getApiBaseUrl } from '../config/api';
import { useTabletLayout } from '../hooks/useOrientation';

type CartScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Cart'>;

const CartScreen: React.FC = () => {
  const navigation = useNavigation<CartScreenNavigationProp>();
  const { state, updateQuantity, removeItem, clearCart, createOrder } = useCart();
  const { state: printerState, printTicket } = usePrinter();
  const { isTablet, isTabletLandscape } = useTabletLayout();
  const [tableNumber, setTableNumber] = useState<string>('');
  const [customerName, setCustomerName] = useState<string>('');
  const [paymentMethod, setPaymentMethod] = useState<'card' | 'cash' | 'both' | null>(null);
  const [cardAmount, setCardAmount] = useState<string>('');
  const [cashAmount, setCashAmount] = useState<string>('');

  const handleQuantityChange = (id: string, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id);
    } else {
      updateQuantity(id, quantity);
    }
  };

  const handlePlaceOrder = async () => {
    if (state.items.length === 0) {
      Alert.alert('Commande Vide', 'Veuillez ajouter des articles à la commande.');
      return;
    }

    try {
      // Prepare order data for KitchenOrder API
      const orderData = {
        items: state.items.map(item => ({
          menuItem: item.menuItem._id || item.menuItem.id,
          menuItemName: item.menuItem.name,
          quantity: item.quantity,
          specialInstructions: item.specialInstructions,
          price: item.menuItem.price,
          customizations: item.customizations,
        })),
        tableNumber: tableNumber || undefined,
        customerName: customerName || undefined,
        paymentMethod: paymentMethod || undefined,
        cardAmount: paymentMethod === 'both' && cardAmount ? parseFloat(cardAmount) : undefined,
        cashAmount: paymentMethod === 'both' && cashAmount ? parseFloat(cashAmount) : undefined,
        notes: '',
      };

      // Create kitchen order via API
      console.log('Sending order data:', JSON.stringify(orderData, null, 2));
      
      const response = await fetch(`${getApiBaseUrl()}/kitchen-orders`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(orderData),
      });

      if (!response.ok) {
        const errorData = await response.text();
        console.error('API Error Response:', response.status, errorData);
        throw new Error(`Failed to create kitchen order: ${response.status} - ${errorData}`);
      }

      const kitchenOrder = await response.json();

      // Create order object for display and printing
      const order = {
        id: kitchenOrder.orderNumber.toString(),
        orderNumber: kitchenOrder.orderNumber,
        items: state.items,
        totalAmount: state.totalAmount,
        orderTime: new Date(kitchenOrder.orderTime),
        tableNumber: kitchenOrder.tableNumber,
        customerName: kitchenOrder.customerName,
        paymentMethod: kitchenOrder.paymentMethod,
        cardAmount: kitchenOrder.cardAmount,
        cashAmount: kitchenOrder.cashAmount,
      };

      if (printerState.isConnected) {
        await printTicket(order);
        Alert.alert(
          'Commande Créée et Imprimée !',
          `Commande Cuisine #${kitchenOrder.orderNumber} a été créée et envoyée à l\'imprimante.\nTotal: $${order.totalAmount.toFixed(2)}`,
          [
            {
              text: 'Nouvelle Commande',
              onPress: () => {
                clearCart();
                setTableNumber('');
                setCustomerName('');
                setPaymentMethod(null);
                setCardAmount('');
                setCashAmount('');
                navigation.navigate('Menu');
              },
            },
          ]
        );
      } else {
        Alert.alert(
          'Commande Créée !',
          `Commande Cuisine #${kitchenOrder.orderNumber} a été créée.\nTotal: $${order.totalAmount.toFixed(2)}\n\nImprimante non connectée - veuillez connecter l\'imprimante pour imprimer le ticket.`,
          [
            {
              text: 'Voir le Ticket',
              onPress: () => {
                clearCart();
                setTableNumber('');
                setCustomerName('');
                setPaymentMethod(null);
                setCardAmount('');
                setCashAmount('');
                navigation.navigate('OrderTicket', { order });
              },
            },
            {
              text: 'New Order',
              onPress: () => {
                clearCart();
                setTableNumber('');
                setCustomerName('');
                setPaymentMethod(null);
                setCardAmount('');
                setCashAmount('');
                navigation.navigate('Menu');
              },
            },
          ]
        );
      }

      // Navigate to order ticket screen
      navigation.navigate('OrderTicket', { order });
    } catch (error) {
      console.error('Error creating order:', error);
      Alert.alert('Erreur', 'Échec de la création de la commande. Veuillez réessayer.');
    }
  };

  const renderCartItem = ({ item }: { item: CartItem }) => (
    <View style={styles.cartItem}>
      <View style={styles.itemInfo}>
        <Text style={styles.itemName}>{item.menuItem.name ? item.menuItem.name.toUpperCase() : 'UNKNOWN ITEM'}</Text>
        <Text style={styles.itemPrice}>${item.menuItem.price.toFixed(2)} CHACUN</Text>
        
        {/* Kitchen Order Details */}
        {item.customizations && (
          <View style={styles.customizationDetails}>
            <Text style={styles.customizationHeader}>📋 DÉTAILS DE LA COMMANDE:</Text>
            {console.log('CartScreen - Item customizations:', item.menuItem.name, item.customizations)}
            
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
            
            {/* Fallback: Show any other customization data */}
            {!item.customizations.size && !item.customizations.meats && !item.customizations.meat && !item.customizations.option && !item.customizations.sauces && !item.customizations.bread && !item.customizations.selectedDrink && (
              <Text style={styles.customizationItem}>• Raw Data: <Text style={styles.customizationValue}>{JSON.stringify(item.customizations)}</Text></Text>
            )}
          </View>
        )}
        
        {item.specialInstructions && (
          <Text style={styles.specialInstructions}>
            NOTE: {item.specialInstructions}
          </Text>
        )}
      </View>
      
      <View style={styles.quantityControls}>
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleQuantityChange(item.menuItem.id, item.quantity - 1)}
        >
          <Text style={styles.quantityButtonText}>-</Text>
        </TouchableOpacity>
        
        <Text style={styles.quantity}>{item.quantity}</Text>
        
        <TouchableOpacity
          style={styles.quantityButton}
          onPress={() => handleQuantityChange(item.menuItem.id, item.quantity + 1)}
        >
          <Text style={styles.quantityButtonText}>+</Text>
        </TouchableOpacity>
      </View>
      
      <View style={styles.itemTotal}>
        <Text style={styles.itemTotalText}>
          ${(item.menuItem.price * item.quantity).toFixed(2)}
        </Text>
        <TouchableOpacity
          style={styles.removeButton}
          onPress={() => removeItem(item.menuItem.id)}
        >
          <Text style={styles.removeButtonText}>SUPPRIMER</Text>
        </TouchableOpacity>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={[styles.content, isTabletLandscape && styles.contentLandscape]}>
        <View style={[styles.leftColumn, isTabletLandscape && styles.leftColumnLandscape]}>
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Text style={styles.backButtonText}>← RETOUR</Text>
            </TouchableOpacity>
            <Text style={styles.title}>COMMANDE ACTUELLE</Text>
            <View style={styles.placeholder} />
          </View>

      {state.items.length === 0 ? (
        <View style={styles.emptyCart}>
          <Text style={styles.emptyCartText}>🛒 AUCUN ARTICLE DANS LA COMMANDE</Text>
          <Text style={styles.emptyCartSubtext}>
            Ajoutez des articles du menu, puis revenez ici pour confirmer votre commande
          </Text>
          <TouchableOpacity
            style={styles.shopButton}
            onPress={() => navigation.navigate('Menu')}
          >
            <Text style={styles.shopButtonText}>➕ AJOUTER DES ARTICLES À LA COMMANDE</Text>
          </TouchableOpacity>
        </View>
      ) : (
        <>
          <View style={styles.orderInfo}>
            <TextInput
              style={styles.input}
              placeholder="TABLE NUMBER"
              value={tableNumber}
              onChangeText={setTableNumber}
            />
            <TextInput
              style={styles.input}
              placeholder="CUSTOMER NAME"
              value={customerName}
              onChangeText={setCustomerName}
            />
          </View>

          <FlatList
            data={state.items}
            renderItem={renderCartItem}
            keyExtractor={(item) => item.menuItem.id}
            contentContainerStyle={styles.cartList}
            showsVerticalScrollIndicator={false}
          />

          <View style={styles.orderSummary}>
            <View style={styles.totalRow}>
              <Text style={styles.totalLabel}>TOTAL:</Text>
              <Text style={styles.totalAmount}>${state.totalAmount.toFixed(2)}</Text>
            </View>
            
            {/* Payment Method Section */}
            <View style={styles.paymentSection}>
              <Text style={styles.paymentTitle}>MÉTHODE DE PAIEMENT:</Text>
              <View style={styles.paymentButtons}>
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    paymentMethod === 'card' && styles.paymentButtonSelected
                  ]}
                  onPress={() => setPaymentMethod('card')}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    paymentMethod === 'card' && styles.paymentButtonTextSelected
                  ]}>CARTE</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    paymentMethod === 'cash' && styles.paymentButtonSelected
                  ]}
                  onPress={() => setPaymentMethod('cash')}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    paymentMethod === 'cash' && styles.paymentButtonTextSelected
                  ]}>ESPÈCES</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    paymentMethod === 'both' && styles.paymentButtonSelected
                  ]}
                  onPress={() => setPaymentMethod('both')}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    paymentMethod === 'both' && styles.paymentButtonTextSelected
                  ]}>LES DEUX</Text>
                </TouchableOpacity>
              </View>
              
              {/* Payment Amount Inputs for Both */}
              {paymentMethod === 'both' && (
                <View style={styles.paymentAmounts}>
                  <View style={styles.amountInputContainer}>
                    <Text style={styles.amountLabel}>MONTANT CARTE:</Text>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0.00"
                      value={cardAmount}
                      onChangeText={setCardAmount}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.amountInputContainer}>
                    <Text style={styles.amountLabel}>MONTANT ESPÈCES:</Text>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0.00"
                      value={cashAmount}
                      onChangeText={setCashAmount}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              )}
            </View>
            
            <View style={styles.printerStatus}>
              <View style={[
                styles.statusIndicator,
                printerState.isConnected ? styles.connected : styles.disconnected
              ]} />
              <Text style={styles.statusText}>
                Imprimante: {printerState.isConnected ? 'Connectée' : 'Déconnectée'}
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.placeOrderButton}
              onPress={handlePlaceOrder}
            >
              <Text style={styles.placeOrderButtonText}>
                ✅ {printerState.isConnected ? 'CONFIRMER ET IMPRIMER LA COMMANDE' : 'CONFIRMER LA COMMANDE'}
              </Text>
            </TouchableOpacity>
          </View>
        </>
      )}
        </View>
        
        {isTabletLandscape && (
          <View style={styles.rightColumn}>
            <View style={styles.summaryCard}>
              <Text style={styles.summaryTitle}>RÉSUMÉ DE LA COMMANDE</Text>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Articles:</Text>
                <Text style={styles.summaryValue}>{state.items.length}</Text>
              </View>
              <View style={styles.summaryRow}>
                <Text style={styles.summaryLabel}>Total:</Text>
                <Text style={styles.summaryValue}>€{state.totalAmount.toFixed(2)}</Text>
              </View>
            </View>
            
            {/* Payment Method Section for Tablet Landscape */}
            <View style={styles.paymentSection}>
              <Text style={styles.paymentTitle}>MÉTHODE DE PAIEMENT:</Text>
              <View style={styles.paymentButtons}>
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    paymentMethod === 'card' && styles.paymentButtonSelected
                  ]}
                  onPress={() => setPaymentMethod('card')}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    paymentMethod === 'card' && styles.paymentButtonTextSelected
                  ]}>CARTE</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    paymentMethod === 'cash' && styles.paymentButtonSelected
                  ]}
                  onPress={() => setPaymentMethod('cash')}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    paymentMethod === 'cash' && styles.paymentButtonTextSelected
                  ]}>ESPÈCES</Text>
                </TouchableOpacity>
                
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    paymentMethod === 'both' && styles.paymentButtonSelected
                  ]}
                  onPress={() => setPaymentMethod('both')}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    paymentMethod === 'both' && styles.paymentButtonTextSelected
                  ]}>LES DEUX</Text>
                </TouchableOpacity>
              </View>
              
              {/* Payment Amount Inputs for Both */}
              {paymentMethod === 'both' && (
                <View style={styles.paymentAmounts}>
                  <View style={styles.amountInputContainer}>
                    <Text style={styles.amountLabel}>MONTANT CARTE:</Text>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0.00"
                      value={cardAmount}
                      onChangeText={setCardAmount}
                      keyboardType="numeric"
                    />
                  </View>
                  <View style={styles.amountInputContainer}>
                    <Text style={styles.amountLabel}>MONTANT ESPÈCES:</Text>
                    <TextInput
                      style={styles.amountInput}
                      placeholder="0.00"
                      value={cashAmount}
                      onChangeText={setCashAmount}
                      keyboardType="numeric"
                    />
                  </View>
                </View>
              )}
            </View>
            
            <View style={styles.printerStatus}>
              <View style={[
                styles.statusIndicator,
                printerState.isConnected ? styles.connected : styles.disconnected
              ]} />
              <Text style={styles.statusText}>
                Imprimante: {printerState.isConnected ? 'Connectée' : 'Déconnectée'}
              </Text>
            </View>
            
            <TouchableOpacity
              style={styles.placeOrderButton}
              onPress={handlePlaceOrder}
            >
              <Text style={styles.placeOrderButtonText}>
                ✅ {printerState.isConnected ? 'CONFIRMER ET IMPRIMER LA COMMANDE' : 'CONFIRMER LA COMMANDE'}
              </Text>
            </TouchableOpacity>
          </View>
        )}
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
    fontWeight: 'bold',
  },
  title: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 1,
  },
  placeholder: {
    width: 60,
  },
  emptyCart: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyCartText: {
    fontSize: 18,
    color: '#000000',
    marginBottom: 10,
    textAlign: 'center',
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  emptyCartSubtext: {
    fontSize: 14,
    color: '#666666',
    marginBottom: 30,
    textAlign: 'center',
    lineHeight: 20,
    paddingHorizontal: 20,
  },
  shopButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 30,
    paddingVertical: 12,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#000000',
  },
  shopButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  orderInfo: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  input: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    marginBottom: 10,
    backgroundColor: '#ffffff',
    color: '#000000',
    fontWeight: '500',
  },
  cartList: {
    padding: 20,
  },
  cartItem: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 20,
    marginBottom: 15,
    borderWidth: 2,
    borderColor: '#000000',
  },
  itemInfo: {
    marginBottom: 15,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  itemPrice: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  specialInstructions: {
    fontSize: 14,
    color: '#000000',
    fontStyle: 'italic',
    marginTop: 8,
    fontWeight: 'bold',
    backgroundColor: '#f0f0f0',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#000000',
  },
  customizationDetails: {
    marginTop: 8,
    backgroundColor: '#f8f9fa',
    padding: 8,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  customizationHeader: {
    fontSize: 13,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
  },
  customizationItem: {
    fontSize: 12,
    color: '#000000',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  customizationValue: {
    fontWeight: 'bold',
  },
  comboIncluded: {
    fontSize: 12,
    color: '#28a745',
    fontWeight: 'bold',
    fontFamily: 'monospace',
    marginBottom: 2,
  },
  comboDetail: {
    fontSize: 12,
    color: '#000000',
    fontFamily: 'monospace',
    marginLeft: 8,
    marginBottom: 2,
  },
  soloItem: {
    fontSize: 12,
    color: '#666666',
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
  quantityControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
  },
  quantityButton: {
    backgroundColor: '#000000',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
  },
  quantityButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantity: {
    fontSize: 18,
    fontWeight: 'bold',
    marginHorizontal: 20,
    color: '#000000',
  },
  itemTotal: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemTotalText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
  removeButton: {
    paddingVertical: 5,
  },
  removeButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  orderSummary: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderTopWidth: 2,
    borderTopColor: '#000000',
  },
  totalRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  totalLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 1,
  },
  totalAmount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
  },
  printerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 15,
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#000000',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  connected: {
    backgroundColor: '#000000',
  },
  disconnected: {
    backgroundColor: '#666666',
  },
  statusText: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '500',
  },
  placeOrderButton: {
    backgroundColor: '#000000',
    paddingVertical: 20,
    paddingHorizontal: 20,
    borderRadius: 10,
    alignItems: 'center',
    borderWidth: 3,
    borderColor: '#000000',
    marginTop: 20,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 6,
    elevation: 8,
  },
  placeOrderButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
    letterSpacing: 2,
  },
  paymentSection: {
    marginBottom: 15,
  },
  paymentTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 10,
    letterSpacing: 1,
  },
  paymentButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  paymentButton: {
    flex: 1,
    backgroundColor: '#ffffff',
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#000000',
    marginHorizontal: 4,
    alignItems: 'center',
  },
  paymentButtonSelected: {
    backgroundColor: '#000000',
  },
  paymentButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 0.5,
  },
  paymentButtonTextSelected: {
    color: '#ffffff',
  },
  paymentAmounts: {
    marginTop: 10,
  },
  amountInputContainer: {
    marginBottom: 10,
  },
  amountLabel: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 5,
    letterSpacing: 0.5,
  },
  amountInput: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#000000',
    fontWeight: '500',
  },
  // Tablet-specific styles
  contentLandscape: {
    flexDirection: 'row',
  },
  leftColumn: {
    flex: 1,
  },
  leftColumnLandscape: {
    flex: 2,
    paddingRight: 20,
  },
  rightColumn: {
    flex: 1,
    paddingLeft: 20,
  },
  summaryCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 20,
    marginTop: 20,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
    textAlign: 'center',
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
  },
  summaryLabel: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  summaryValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
});

export default CartScreen;
