import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  TextInput,
  Modal,
} from 'react-native';
import { useNavigation, useRoute, RouteProp } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useDatabase } from '../context/DatabaseContext';
import { useTabletLayout } from '../hooks/useOrientation';

type OrderDetailsScreenNavigationProp = StackNavigationProp<RootStackParamList, 'OrderDetails'>;
type OrderDetailsScreenRouteProp = RouteProp<RootStackParamList, 'OrderDetails'>;

interface KitchenOrder {
  _id: string;
  orderNumber: number;
  items: Array<{
    menuItem: string;
    menuItemName: string;
    quantity: number;
    price: number;
    customizations?: any;
    specialInstructions?: string;
  }>;
  totalAmount: number;
  tableNumber?: string;
  paymentMethod: string;
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const OrderDetailsScreen: React.FC = () => {
  const navigation = useNavigation<OrderDetailsScreenNavigationProp>();
  const route = useRoute<OrderDetailsScreenRouteProp>();
  const { apiCall } = useDatabase();
  const { isTablet, isTabletLandscape } = useTabletLayout();
  
  const { order: initialOrder } = route.params;
  const [order, setOrder] = useState<KitchenOrder>(initialOrder);
  const [editing, setEditing] = useState(false);
  const [editModalVisible, setEditModalVisible] = useState(false);
  const [editingItem, setEditingItem] = useState<any>(null);
  const [editForm, setEditForm] = useState({
    quantity: 1,
    specialInstructions: '',
    notes: '',
    tableNumber: '',
    paymentMethod: 'cash',
  });

  useEffect(() => {
    setEditForm({
      quantity: editingItem?.quantity || 1,
      specialInstructions: editingItem?.specialInstructions || '',
      notes: order.notes || '',
      tableNumber: order.tableNumber || '',
      paymentMethod: order.paymentMethod || 'cash',
    });
  }, [editingItem, order]);

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const handleEditItem = (item: any) => {
    setEditingItem(item);
    setEditModalVisible(true);
  };

  const handleSaveItem = () => {
    if (!editingItem) return;

    const updatedItems = order.items.map(item => {
      if (item.menuItem === editingItem.menuItem) {
        return {
          ...item,
          quantity: editForm.quantity,
          specialInstructions: editForm.specialInstructions,
        };
      }
      return item;
    });

    const updatedOrder = {
      ...order,
      items: updatedItems,
      notes: editForm.notes,
      tableNumber: editForm.tableNumber,
      paymentMethod: editForm.paymentMethod,
      totalAmount: updatedItems.reduce((sum, item) => sum + (item.price * item.quantity), 0),
    };

    setOrder(updatedOrder);
    setEditModalVisible(false);
    setEditingItem(null);
  };

  const handleSaveOrder = async () => {
    try {
      const response = await apiCall(`/kitchen-orders/${order._id}`, 'PUT', order);
      
      if (response.success) {
        Alert.alert('Succès', 'Commande mise à jour avec succès');
        setEditing(false);
      } else {
        Alert.alert('Erreur', 'Échec de la mise à jour de la commande');
      }
    } catch (error) {
      console.error('Failed to update order:', error);
      Alert.alert('Error', 'Failed to update order');
    }
  };

  const renderCustomizations = (customizations: any) => {
    if (!customizations) return null;

    const items = [];
    
    // Handle different customization types
    if (customizations.sauces) {
      items.push(`Sauces: ${customizations.sauces.join(', ')}`);
    }
    if (customizations.meat) {
      items.push(`Meat: ${customizations.meat}`);
    }
    if (customizations.size) {
      items.push(`Size: ${customizations.size}`);
    }
    if (customizations.salad) {
      const saladItems = [];
      if (customizations.salad.tomato) saladItems.push('Tomato');
      if (customizations.salad.onion) saladItems.push('Onion');
      if (customizations.salad.salade) saladItems.push('Lettuce');
      if (saladItems.length > 0) {
        items.push(`Salad: ${saladItems.join(', ')}`);
      }
    }
    if (customizations.supplements && customizations.supplements.length > 0) {
      items.push(`Supplements: ${customizations.supplements.join(', ')}`);
    }
    if (customizations.fries) {
      items.push(`Fries: ${customizations.fries}`);
    }
    if (customizations.drink) {
      items.push(`Drink: ${customizations.drink}`);
    }
    if (customizations.menu) {
      items.push('Menu: Yes');
    }

    return items.map((item, index) => (
      <Text key={index} style={[styles.customizationText, isTablet && styles.customizationTextTablet]}>
        • {item}
      </Text>
    ));
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Commande #{order.orderNumber}</Text>
        <TouchableOpacity
          style={styles.editButton}
          onPress={() => setEditing(!editing)}
        >
          <Text style={styles.editButtonText}>
            {editing ? 'Cancel' : 'Edit'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView style={[styles.content, isTabletLandscape && styles.contentLandscape]}>
        {/* Order Info */}
        <View style={[styles.infoCard, isTablet && styles.infoCardTablet]}>
          <Text style={[styles.cardTitle, isTablet && styles.cardTitleTablet]}>Informations de la Commande</Text>
          
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isTablet && styles.infoLabelTablet]}>Date:</Text>
            <Text style={[styles.infoValue, isTablet && styles.infoValueTablet]}>
              {formatDate(order.createdAt)}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isTablet && styles.infoLabelTablet]}>Heure:</Text>
            <Text style={[styles.infoValue, isTablet && styles.infoValueTablet]}>
              {formatTime(order.createdAt)}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isTablet && styles.infoLabelTablet]}>Total:</Text>
            <Text style={[styles.infoValue, isTablet && styles.infoValueTablet]}>
              ${order.totalAmount.toFixed(2)}
            </Text>
          </View>
          
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isTablet && styles.infoLabelTablet]}>Paiement:</Text>
            {editing ? (
              <View style={styles.paymentMethodSelector}>
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    editForm.paymentMethod === 'cash' && styles.paymentButtonActive
                  ]}
                  onPress={() => setEditForm({...editForm, paymentMethod: 'cash'})}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    editForm.paymentMethod === 'cash' && styles.paymentButtonTextActive
                  ]}>Espèces</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.paymentButton,
                    editForm.paymentMethod === 'card' && styles.paymentButtonActive
                  ]}
                  onPress={() => setEditForm({...editForm, paymentMethod: 'card'})}
                >
                  <Text style={[
                    styles.paymentButtonText,
                    editForm.paymentMethod === 'card' && styles.paymentButtonTextActive
                  ]}>Carte</Text>
                </TouchableOpacity>
              </View>
            ) : (
              <Text style={[styles.infoValue, isTablet && styles.infoValueTablet]}>
                {order.paymentMethod ? order.paymentMethod.toUpperCase() : 'NOT SET'}
              </Text>
            )}
          </View>
          
          <View style={styles.infoRow}>
            <Text style={[styles.infoLabel, isTablet && styles.infoLabelTablet]}>Table:</Text>
            {editing ? (
              <TextInput
                style={[styles.input, isTablet && styles.inputTablet]}
                value={editForm.tableNumber}
                onChangeText={(text) => setEditForm({...editForm, tableNumber: text})}
                placeholder="Table number"
              />
            ) : (
              <Text style={[styles.infoValue, isTablet && styles.infoValueTablet]}>
                {order.tableNumber || 'N/A'}
              </Text>
            )}
          </View>
          
          {editing && (
            <View style={styles.infoRow}>
              <Text style={[styles.infoLabel, isTablet && styles.infoLabelTablet]}>Notes:</Text>
              <TextInput
                style={[styles.input, styles.textArea, isTablet && styles.inputTablet]}
                value={editForm.notes}
                onChangeText={(text) => setEditForm({...editForm, notes: text})}
                placeholder="Order notes"
                multiline
                numberOfLines={3}
              />
            </View>
          )}
        </View>

        {/* Order Items */}
        <View style={[styles.itemsCard, isTablet && styles.itemsCardTablet]}>
          <Text style={[styles.cardTitle, isTablet && styles.cardTitleTablet]}>Articles de la Commande</Text>
          
          {order.items.map((item, index) => (
            <View key={index} style={[styles.itemCard, isTablet && styles.itemCardTablet]}>
              <View style={styles.itemHeader}>
                <Text style={[styles.itemName, isTablet && styles.itemNameTablet]}>
                  {item.menuItemName}
                </Text>
                <Text style={[styles.itemPrice, isTablet && styles.itemPriceTablet]}>
                  ${(item.price * item.quantity).toFixed(2)}
                </Text>
              </View>
              
              <View style={styles.itemDetails}>
                <Text style={[styles.itemQuantity, isTablet && styles.itemQuantityTablet]}>
                  Quantity: {item.quantity}
                </Text>
                {item.specialInstructions && (
                  <Text style={[styles.specialInstructions, isTablet && styles.specialInstructionsTablet]}>
                    Special: {item.specialInstructions}
                  </Text>
                )}
              </View>
              
              {item.customizations && (
                <View style={styles.customizations}>
                  {renderCustomizations(item.customizations)}
                </View>
              )}
              
              {editing && (
                <TouchableOpacity
                  style={styles.editItemButton}
                  onPress={() => handleEditItem(item)}
                >
                  <Text style={styles.editItemButtonText}>✏️ Modifier l\'Article</Text>
                </TouchableOpacity>
              )}
            </View>
          ))}
        </View>

        {editing && (
          <TouchableOpacity
            style={[styles.saveButton, isTablet && styles.saveButtonTablet]}
            onPress={handleSaveOrder}
          >
            <Text style={[styles.saveButtonText, isTablet && styles.saveButtonTextTablet]}>
              Save Changes
            </Text>
          </TouchableOpacity>
        )}
      </ScrollView>

      {/* Edit Item Modal */}
      <Modal
        visible={editModalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setEditModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={[styles.modalContent, isTablet && styles.modalContentTablet]}>
            <Text style={[styles.modalTitle, isTablet && styles.modalTitleTablet]}>
              Modifier l\'Article: {editingItem?.menuItemName}
            </Text>
            
            <View style={styles.modalField}>
              <Text style={[styles.modalLabel, isTablet && styles.modalLabelTablet]}>Quantité:</Text>
              <TextInput
                style={[styles.modalInput, isTablet && styles.modalInputTablet]}
                value={editForm.quantity.toString()}
                onChangeText={(text) => setEditForm({...editForm, quantity: parseInt(text) || 1})}
                keyboardType="numeric"
              />
            </View>
            
            <View style={styles.modalField}>
              <Text style={[styles.modalLabel, isTablet && styles.modalLabelTablet]}>Instructions Spéciales:</Text>
              <TextInput
                style={[styles.modalInput, styles.modalTextArea, isTablet && styles.modalInputTablet]}
                value={editForm.specialInstructions}
                onChangeText={(text) => setEditForm({...editForm, specialInstructions: text})}
                placeholder="Instructions spéciales"
                multiline
                numberOfLines={3}
              />
            </View>
            
            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={styles.modalCancelButton}
                onPress={() => setEditModalVisible(false)}
              >
                <Text style={styles.modalCancelButtonText}>Annuler</Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={styles.modalSaveButton}
                onPress={handleSaveItem}
              >
                <Text style={styles.modalSaveButtonText}>Sauvegarder</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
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
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
    backgroundColor: '#ffffff',
  },
  backButton: {
    padding: 8,
  },
  backButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 2,
  },
  editButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
  },
  editButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  contentLandscape: {
    paddingHorizontal: 40,
  },
  infoCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
  },
  infoCardTablet: {
    padding: 30,
    marginBottom: 30,
  },
  cardTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
    letterSpacing: 1,
  },
  cardTitleTablet: {
    fontSize: 24,
    marginBottom: 20,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  infoLabel: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
  },
  infoLabelTablet: {
    fontSize: 18,
  },
  infoValue: {
    fontSize: 16,
    color: '#000000',
  },
  infoValueTablet: {
    fontSize: 18,
  },
  paymentMethodSelector: {
    flexDirection: 'row',
    gap: 10,
  },
  paymentButton: {
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
  },
  paymentButtonActive: {
    backgroundColor: '#000000',
  },
  paymentButtonText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: '500',
  },
  paymentButtonTextActive: {
    color: '#ffffff',
  },
  input: {
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  inputTablet: {
    fontSize: 18,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  textArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  itemsCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 20,
    marginBottom: 20,
  },
  itemsCardTablet: {
    padding: 30,
    marginBottom: 30,
  },
  itemCard: {
    backgroundColor: '#f8f9fa',
    borderWidth: 1,
    borderColor: '#dee2e6',
    borderRadius: 6,
    padding: 15,
    marginBottom: 15,
  },
  itemCardTablet: {
    padding: 20,
    marginBottom: 20,
  },
  itemHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  itemName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    flex: 1,
  },
  itemNameTablet: {
    fontSize: 18,
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
  itemPriceTablet: {
    fontSize: 18,
  },
  itemDetails: {
    marginBottom: 8,
  },
  itemQuantity: {
    fontSize: 14,
    color: '#666666',
  },
  itemQuantityTablet: {
    fontSize: 16,
  },
  specialInstructions: {
    fontSize: 14,
    color: '#666666',
    fontStyle: 'italic',
  },
  specialInstructionsTablet: {
    fontSize: 16,
  },
  customizations: {
    marginTop: 8,
  },
  customizationText: {
    fontSize: 12,
    color: '#000000',
    marginBottom: 2,
  },
  customizationTextTablet: {
    fontSize: 14,
  },
  editItemButton: {
    backgroundColor: '#f8f9fa',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    alignItems: 'center',
    marginTop: 10,
  },
  editItemButtonText: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '500',
  },
  saveButton: {
    backgroundColor: '#000000',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonTablet: {
    paddingVertical: 20,
  },
  saveButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  saveButtonTextTablet: {
    fontSize: 18,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  modalContent: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 20,
    width: '90%',
    maxWidth: 400,
  },
  modalContentTablet: {
    padding: 30,
    maxWidth: 500,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 20,
    textAlign: 'center',
  },
  modalTitleTablet: {
    fontSize: 22,
    marginBottom: 25,
  },
  modalField: {
    marginBottom: 15,
  },
  modalLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#000000',
    marginBottom: 5,
  },
  modalLabelTablet: {
    fontSize: 16,
  },
  modalInput: {
    borderWidth: 1,
    borderColor: '#000000',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 8,
    fontSize: 16,
    backgroundColor: '#ffffff',
  },
  modalInputTablet: {
    fontSize: 18,
    paddingHorizontal: 15,
    paddingVertical: 10,
  },
  modalTextArea: {
    height: 80,
    textAlignVertical: 'top',
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 20,
  },
  modalCancelButton: {
    backgroundColor: '#f8f9fa',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  modalCancelButtonText: {
    color: '#000000',
    fontSize: 14,
    fontWeight: '500',
  },
  modalSaveButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 6,
  },
  modalSaveButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default OrderDetailsScreen;
