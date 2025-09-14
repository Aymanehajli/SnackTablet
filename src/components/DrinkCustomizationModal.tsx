import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { MenuItem } from '../types';
import { drinkApi } from '../services/api';

interface DrinkCustomization {
  selectedDrink: string;
}

interface DrinkCustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: any) => void;
}

const DrinkCustomizationModal: React.FC<DrinkCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<DrinkCustomization>({
    selectedDrink: ''
  });
  const [drinks, setDrinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchDrinks();
    }
  }, [isOpen]);

  const fetchDrinks = async () => {
    setLoading(true);
    try {
      // Use regular drinks API for "boisson 33 cl" category
      const response = await drinkApi.getAll();
      console.log('Drinks response:', response);
      setDrinks(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching drinks:', error);
      setDrinks([]);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    // Use the base price from the item
    return item.price || 0;
  };

  const handleAddToCart = () => {
    if (!customization.selectedDrink) {
      Alert.alert('Sélection Requise', 'Veuillez sélectionner une boisson');
      return;
    }

    const selectedDrink = drinks.find(d => d._id === customization.selectedDrink);
    const finalPrice = calculatePrice();

    const cartItem = {
      ...item,
      price: finalPrice,
      name: `${item.name} (${selectedDrink?.name})`,
      description: `${item.description} - ${selectedDrink?.name}`,
      customizations: {
        selectedDrink: selectedDrink?.name,
        drinkId: customization.selectedDrink,
        originalPrice: item.price
      }
    };

    console.log('Drink cart item being added:', cartItem);
    onAddToCart(cartItem);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Modal
      visible={isOpen}
      animationType="slide"
      presentationStyle="pageSheet"
      onRequestClose={onClose}
    >
      <View style={styles.container}>
        {/* Header */}
        <View style={styles.header}>
          <View style={styles.headerContent}>
            <Text style={styles.title}>Boisson 33 cl</Text>
            <Text style={styles.subtitle}>Sélectionnez votre boisson préférée</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Base Price Display */}
          <View style={styles.priceCard}>
            <View style={styles.priceContent}>
              <View>
                <Text style={styles.priceLabel}>Prix de Base</Text>
                <Text style={styles.basePrice}>€{(item.price || 0).toFixed(2)}</Text>
              </View>
              <View style={styles.priceIcon}>
                <Text style={styles.iconText}>✓</Text>
              </View>
            </View>
          </View>

          {/* Drink Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sélectionner une boisson *</Text>
            <View style={styles.selectContainer}>
              <TextInput
                style={styles.selectInput}
                value={drinks.find(d => d._id === customization.selectedDrink)?.name || ''}
                placeholder={loading ? 'Chargement...' : 'Choisir une boisson...'}
                editable={false}
              />
              <View style={styles.selectOptions}>
                {loading ? (
                  <View style={styles.loadingContainer}>
                    <ActivityIndicator color="#000000" size="small" />
                    <Text style={styles.loadingText}>Chargement...</Text>
                  </View>
                ) : (
                  Array.isArray(drinks) && drinks.map((drink) => (
                    <TouchableOpacity
                      key={drink._id}
                      style={[styles.selectOption, customization.selectedDrink === drink._id && styles.selectOptionSelected]}
                      onPress={() => setCustomization(prev => ({ ...prev, selectedDrink: drink._id }))}
                    >
                      <Text style={[styles.selectOptionText, customization.selectedDrink === drink._id && styles.selectOptionTextSelected]}>
                        {drink.name}
                      </Text>
                    </TouchableOpacity>
                  ))
                )}
              </View>
            </View>
          </View>

          {/* Total Price Display */}
          <View style={styles.totalPriceCard}>
            <View style={styles.totalPriceContent}>
              <View>
                <Text style={styles.totalPriceLabel}>Prix Total</Text>
                <Text style={styles.totalPrice}>€{calculatePrice().toFixed(2)}</Text>
              </View>
              <View style={styles.totalPriceIcon}>
                <Text style={styles.totalIconText}>€</Text>
              </View>
            </View>
          </View>

          {/* Add to Cart Button */}
          <TouchableOpacity
            style={[
              styles.addButton,
              (!customization.selectedDrink || loading) && styles.addButtonDisabled
            ]}
            onPress={handleAddToCart}
            disabled={!customization.selectedDrink || loading}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#ffffff" size="small" />
                <Text style={styles.addButtonText}>Ajout en cours...</Text>
              </View>
            ) : (
              <Text style={styles.addButtonText}>Ajouter au Panier</Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </View>
    </Modal>
  );
};

const styles = {
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  header: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  headerContent: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: '#000000',
  },
  subtitle: {
    fontSize: 14,
    color: '#000000',
    marginTop: 2,
  },
  closeButton: {
    padding: 5,
  },
  closeButtonText: {
    fontSize: 30,
    color: '#000000',
    fontWeight: '300' as const,
  },
  content: {
    flex: 1,
    padding: 20,
  },
  priceCard: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000000',
    marginBottom: 20,
  },
  priceContent: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  priceLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#000000',
  },
  basePrice: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: '#000000',
  },
  priceIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#000000',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  iconText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold' as const,
  },
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    color: '#000000',
    marginBottom: 15,
  },
  selectContainer: {
    position: 'relative' as const,
  },
  selectInput: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#000000',
  },
  selectOptions: {
    position: 'absolute' as const,
    top: '100%',
    left: 0,
    right: 0,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
    borderTopWidth: 0,
    borderBottomLeftRadius: 12,
    borderBottomRightRadius: 12,
    zIndex: 1000,
  },
  selectOption: {
    paddingHorizontal: 15,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  selectOptionSelected: {
    backgroundColor: '#000000',
  },
  selectOptionText: {
    fontSize: 16,
    color: '#000000',
  },
  selectOptionTextSelected: {
    color: '#ffffff',
  },
  loadingContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    justifyContent: 'center' as const,
    padding: 20,
  },
  loadingText: {
    marginLeft: 10,
    fontSize: 16,
    color: '#000000',
  },
  totalPriceCard: {
    backgroundColor: '#000000',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
  },
  totalPriceContent: {
    flexDirection: 'row' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'center' as const,
  },
  totalPriceLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#ffffff',
    opacity: 0.9,
  },
  totalPrice: {
    fontSize: 24,
    fontWeight: 'bold' as const,
    color: '#ffffff',
  },
  totalPriceIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#ffffff',
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  totalIconText: {
    color: '#000000',
    fontSize: 16,
    fontWeight: 'bold' as const,
  },
  addButton: {
    backgroundColor: '#000000',
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    alignItems: 'center' as const,
    marginBottom: 20,
  },
  addButtonDisabled: {
    backgroundColor: '#666666',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 18,
    fontWeight: 'bold' as const,
  },
};

export default DrinkCustomizationModal;
