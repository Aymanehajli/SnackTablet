import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
  Alert,
  RefreshControl,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { useDatabase } from '../context/DatabaseContext';
import { useTabletLayout } from '../hooks/useOrientation';
import { usePrinter } from '../context/PrinterContext';

type OrdersScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Orders'>;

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
  paymentMethod?: string; // Made optional to handle existing orders
  notes?: string;
  createdAt: string;
  updatedAt: string;
}

const OrdersScreen: React.FC = () => {
  const navigation = useNavigation<OrdersScreenNavigationProp>();
  const { apiCall } = useDatabase();
  const { isTablet, isTabletLandscape } = useTabletLayout();
  const { printOrder } = usePrinter();
  
  const [orders, setOrders] = useState<KitchenOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  useEffect(() => {
    loadOrders();
  }, [selectedDate]);

  const loadOrders = async () => {
    try {
      setLoading(true);
      const response = await apiCall('/kitchen-orders', 'GET');
      
      if (response.success) {
        // Filter orders by selected date
        const today = selectedDate.toISOString().split('T')[0];
        const filteredOrders = response.data.filter((order: KitchenOrder) => {
          const orderDate = new Date(order.createdAt).toISOString().split('T')[0];
          return orderDate === today;
        });
        
        // Sort by order number (newest first)
        filteredOrders.sort((a: KitchenOrder, b: KitchenOrder) => b.orderNumber - a.orderNumber);
        
        setOrders(filteredOrders);
      }
    } catch (error) {
      console.error('Failed to load orders:', error);
      Alert.alert('Erreur', 'Échec du chargement des commandes');
    } finally {
      setLoading(false);
    }
  };

  const onRefresh = async () => {
    setRefreshing(true);
    await loadOrders();
    setRefreshing(false);
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    });
  };

  const formatTime = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const changeDate = (direction: 'prev' | 'next') => {
    const newDate = new Date(selectedDate);
    newDate.setDate(newDate.getDate() + (direction === 'next' ? 1 : -1));
    setSelectedDate(newDate);
  };

  const handleOrderPress = (order: KitchenOrder) => {
    // Navigate to order details screen
    navigation.navigate('OrderDetails', { order });
  };

  const handlePrintAllOrders = async () => {
    try {
      if (orders.length === 0) {
        Alert.alert('Aucune Commande', 'Il n\'y a aucune commande à imprimer pour cette date.');
        return;
      }

      Alert.alert(
        'Imprimer Toutes les Commandes',
        `Voulez-vous imprimer toutes les ${orders.length} commandes pour ${formatDate(selectedDate)}?`,
        [
          { text: 'Annuler', style: 'cancel' },
          { 
            text: 'Imprimer', 
            onPress: async () => {
              try {
                for (const order of orders) {
                  await printOrder(order);
                  // Small delay between prints
                  await new Promise(resolve => setTimeout(resolve, 500));
                }
                Alert.alert('Succès', 'Toutes les commandes ont été envoyées à l\'imprimante.');
              } catch (error) {
                console.error('Print error:', error);
                Alert.alert('Erreur d\'Impression', 'Échec de l\'impression de certaines commandes. Veuillez vérifier votre connexion imprimante.');
              }
            }
          }
        ]
      );
    } catch (error) {
      console.error('Print all orders error:', error);
      Alert.alert('Erreur', 'Échec de l\'impression des commandes');
    }
  };

  const renderOrderItem = ({ item }: { item: KitchenOrder }) => (
    <TouchableOpacity
      style={[styles.orderCard, isTablet && styles.orderCardTablet]}
      onPress={() => handleOrderPress(item)}
    >
      <View style={styles.orderHeader}>
        <Text style={[styles.orderNumber, isTablet && styles.orderNumberTablet]}>
          Commande #{item.orderNumber}
        </Text>
        <Text style={[styles.orderTime, isTablet && styles.orderTimeTablet]}>
          {formatTime(item.createdAt)}
        </Text>
      </View>
      
      <View style={styles.orderDetails}>
        <Text style={[styles.orderTotal, isTablet && styles.orderTotalTablet]}>
          ${item.totalAmount.toFixed(2)}
        </Text>
        <Text style={[styles.orderItems, isTablet && styles.orderItemsTablet]}>
          {item.items.length} article{item.items.length !== 1 ? 's' : ''}
        </Text>
      </View>
      
      <View style={styles.orderFooter}>
        <Text style={[styles.paymentMethod, isTablet && styles.paymentMethodTablet]}>
          Paiement: {item.paymentMethod ? item.paymentMethod.toUpperCase() : 'NON DÉFINI'}
        </Text>
        {item.tableNumber && (
          <Text style={[styles.tableNumber, isTablet && styles.tableNumberTablet]}>
            Table: {item.tableNumber}
          </Text>
        )}
      </View>
      
      <View style={styles.actionButtons}>
        <TouchableOpacity
          style={[styles.editButton, isTablet && styles.editButtonTablet]}
          onPress={() => handleOrderPress(item)}
        >
          <Text style={[styles.editButtonText, isTablet && styles.editButtonTextTablet]}>
            ✏️ Modifier la Commande
          </Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.printOrderButton, isTablet && styles.printOrderButtonTablet]}
          onPress={() => printOrder(item)}
        >
          <Text style={[styles.printOrderButtonText, isTablet && styles.printOrderButtonTextTablet]}>
            🖨️ Imprimer
          </Text>
        </TouchableOpacity>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.backButtonText}>← Retour</Text>
        </TouchableOpacity>
        <Text style={styles.title}>Commandes</Text>
        <TouchableOpacity
          style={styles.printButton}
          onPress={handlePrintAllOrders}
        >
          <Text style={styles.printButtonText}>🖨️ Tout Imprimer</Text>
        </TouchableOpacity>
      </View>

      <View style={[styles.content, isTabletLandscape && styles.contentLandscape]}>
        {/* Date Selector */}
        <View style={[styles.dateSelector, isTablet && styles.dateSelectorTablet]}>
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => changeDate('prev')}
          >
            <Text style={styles.dateButtonText}>←</Text>
          </TouchableOpacity>
          
          <Text style={[styles.dateText, isTablet && styles.dateTextTablet]}>
            {formatDate(selectedDate)}
          </Text>
          
          <TouchableOpacity
            style={styles.dateButton}
            onPress={() => changeDate('next')}
          >
            <Text style={styles.dateButtonText}>→</Text>
          </TouchableOpacity>
        </View>

        {/* Orders List */}
        <View style={[styles.ordersContainer, isTabletLandscape && styles.ordersContainerLandscape]}>
          {loading ? (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>Chargement des commandes...</Text>
            </View>
          ) : orders.length === 0 ? (
            <View style={styles.emptyContainer}>
              <Text style={styles.emptyText}>Aucune commande trouvée pour cette date</Text>
              <Text style={styles.emptySubtext}>
                Orders will appear here once customers place them
              </Text>
            </View>
          ) : (
            <FlatList
              data={orders}
              renderItem={renderOrderItem}
              keyExtractor={(item) => item._id}
              contentContainerStyle={styles.ordersList}
              showsVerticalScrollIndicator={true}
              refreshControl={
                <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
              }
              numColumns={isTablet ? (isTabletLandscape ? 2 : 1) : 1}
              key={isTablet ? `${isTabletLandscape ? 'landscape' : 'portrait'}` : 'phone'}
              style={styles.flatListStyle}
              removeClippedSubviews={true}
              maxToRenderPerBatch={10}
              updateCellsBatchingPeriod={50}
              initialNumToRender={10}
              windowSize={10}
              getItemLayout={(data, index) => ({
                length: isTablet ? 200 : 150,
                offset: (isTablet ? 200 : 150) * index,
                index,
              })}
            />
          )}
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
  placeholder: {
    width: 60,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  contentLandscape: {
    flexDirection: 'row',
  },
  dateSelector: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f8f9fa',
    padding: 15,
    borderRadius: 8,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: '#dee2e6',
  },
  dateSelectorTablet: {
    padding: 20,
    marginBottom: 30,
  },
  dateButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 6,
  },
  dateButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  dateText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    textAlign: 'center',
  },
  dateTextTablet: {
    fontSize: 20,
  },
  ordersContainer: {
    flex: 1,
  },
  ordersContainerLandscape: {
    flex: 1,
    paddingLeft: 20,
  },
  ordersList: {
    paddingBottom: 100, // Increased padding to ensure last items are accessible
    paddingTop: 10,
  },
  flatListStyle: {
    flex: 1,
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  orderCardTablet: {
    padding: 20,
    marginBottom: 20,
  },
  orderHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
  },
  orderNumberTablet: {
    fontSize: 22,
  },
  orderTime: {
    fontSize: 14,
    color: '#666666',
  },
  orderTimeTablet: {
    fontSize: 16,
  },
  orderDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  orderTotal: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
  },
  orderTotalTablet: {
    fontSize: 24,
  },
  orderItems: {
    fontSize: 14,
    color: '#666666',
  },
  orderItemsTablet: {
    fontSize: 16,
  },
  orderFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 10,
  },
  paymentMethod: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '500',
  },
  paymentMethodTablet: {
    fontSize: 14,
  },
  tableNumber: {
    fontSize: 12,
    color: '#666666',
  },
  tableNumberTablet: {
    fontSize: 14,
  },
  editButton: {
    backgroundColor: '#f8f9fa',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#dee2e6',
    alignItems: 'center',
    flex: 1,
    marginRight: 8,
  },
  editButtonText: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '500',
  },
  editButtonTextTablet: {
    fontSize: 14,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  printOrderButton: {
    backgroundColor: '#000000',
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 6,
    alignItems: 'center',
    flex: 1,
    marginLeft: 8,
  },
  printOrderButtonText: {
    fontSize: 12,
    color: '#ffffff',
    fontWeight: '500',
  },
  printOrderButtonTextTablet: {
    fontSize: 14,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    fontSize: 16,
    color: '#666666',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  emptyText: {
    fontSize: 18,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 10,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    lineHeight: 20,
  },
  printButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 6,
  },
  printButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
  },
});

export default OrdersScreen;
