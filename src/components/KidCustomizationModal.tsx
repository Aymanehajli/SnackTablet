import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { MenuItem } from '../types';
import { sauceApi } from '../services/api';

interface KidCustomization {
  option: 'nuggets' | 'cheese';
  sauce: string;
  specialRequest: string;
}

interface KidCustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: any) => void;
}

const KidCustomizationModal: React.FC<KidCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<KidCustomization>({
    option: 'nuggets',
    sauce: '',
    specialRequest: ''
  });
  const [sauces, setSauces] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchSauces();
    }
  }, [isOpen]);

  const fetchSauces = async () => {
    setLoading(true);
    try {
      const response = await sauceApi.getAll();
      console.log('Sauces response:', response);
      setSauces(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching sauces:', error);
      setSauces([]);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    // Use the base price from the item
    return item.price;
  };

  const handleAddToCart = () => {
    if (!customization.sauce) {
      Alert.alert('Sauce Required', 'Please select a sauce');
      return;
    }

    const selectedSauce = sauces.find(s => s._id === customization.sauce);
    const finalPrice = calculatePrice();

    const cartItem = {
      ...item,
      price: finalPrice,
      name: `${item.name} (${customization.option === 'nuggets' ? '4 Nuggets' : 'Cheese'}, ${selectedSauce?.name})`,
      description: `${item.description} - ${customization.option === 'nuggets' ? '4 Nuggets' : 'Cheese'}, Sauce: ${selectedSauce?.name}`,
      customizations: {
        option: customization.option,
        sauce: selectedSauce?.name,
        sauceId: customization.sauce,
        originalPrice: item.price,
        specialRequest: customization.specialRequest
      }
    };

    console.log('Kid cart item being added:', cartItem);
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
            <Text style={styles.title}>Customize {item.name}</Text>
            <Text style={styles.subtitle}>Choose your perfect combination</Text>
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
                <Text style={styles.priceLabel}>Base Price</Text>
                <Text style={styles.basePrice}>€{item.price.toFixed(2)}</Text>
              </View>
              <View style={styles.priceIcon}>
                <Text style={styles.iconText}>✓</Text>
              </View>
            </View>
          </View>

          {/* Option Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Your Option</Text>
            <View style={styles.optionsList}>
              <TouchableOpacity
                style={[
                  styles.optionItem,
                  customization.option === 'nuggets' && styles.optionItemSelected
                ]}
                onPress={() => setCustomization(prev => ({ ...prev, option: 'nuggets' }))}
              >
                <View style={[styles.radioButton, customization.option === 'nuggets' && styles.radioButtonSelected]}>
                  {customization.option === 'nuggets' && <Text style={styles.radioDot}>●</Text>}
                </View>
                <View style={styles.optionContent}>
                  <Text style={[styles.optionText, customization.option === 'nuggets' && styles.optionTextSelected]}>
                    4 Nuggets
                  </Text>
                  <Text style={styles.optionDescription}>Crispy chicken nuggets</Text>
                </View>
              </TouchableOpacity>
              
              <TouchableOpacity
                style={[
                  styles.optionItem,
                  customization.option === 'cheese' && styles.optionItemSelected
                ]}
                onPress={() => setCustomization(prev => ({ ...prev, option: 'cheese' }))}
              >
                <View style={[styles.radioButton, customization.option === 'cheese' && styles.radioButtonSelected]}>
                  {customization.option === 'cheese' && <Text style={styles.radioDot}>●</Text>}
                </View>
                <View style={styles.optionContent}>
                  <Text style={[styles.optionText, customization.option === 'cheese' && styles.optionTextSelected]}>
                    Cheese
                  </Text>
                  <Text style={styles.optionDescription}>Melted cheese option</Text>
                </View>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sauce Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Select Sauce *</Text>
            <View style={styles.selectContainer}>
              <TextInput
                style={styles.selectInput}
                value={sauces.find(s => s._id === customization.sauce)?.name || ''}
                placeholder={loading ? 'Loading sauces...' : 'Choose a sauce...'}
                editable={false}
              />
              <View style={styles.selectOptions}>
                {Array.isArray(sauces) && sauces.map((sauce) => (
                  <TouchableOpacity
                    key={sauce._id}
                    style={[styles.selectOption, customization.sauce === sauce._id && styles.selectOptionSelected]}
                    onPress={() => setCustomization(prev => ({ ...prev, sauce: sauce._id }))}
                  >
                    <Text style={[styles.selectOptionText, customization.sauce === sauce._id && styles.selectOptionTextSelected]}>
                      {sauce.name}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          </View>

          {/* Special Request */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Special Request (Optional)</Text>
            <TextInput
              style={styles.textArea}
              placeholder="Any special instructions or requests..."
              value={customization.specialRequest}
              onChangeText={(text) => setCustomization(prev => ({ ...prev, specialRequest: text }))}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Total Price Display */}
          <View style={styles.totalPriceCard}>
            <View style={styles.totalPriceContent}>
              <View>
                <Text style={styles.totalPriceLabel}>Total Price</Text>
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
              (!customization.sauce || loading) && styles.addButtonDisabled
            ]}
            onPress={handleAddToCart}
            disabled={!customization.sauce || loading}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#ffffff" size="small" />
                <Text style={styles.addButtonText}>Adding...</Text>
              </View>
            ) : (
              <Text style={styles.addButtonText}>Add to Cart</Text>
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
  optionsList: {
    gap: 10,
  },
  optionItem: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    padding: 15,
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  optionItemSelected: {
    backgroundColor: '#000000',
  },
  radioButton: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    borderColor: '#000000',
    marginRight: 15,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  radioButtonSelected: {
    backgroundColor: '#000000',
  },
  radioDot: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold' as const,
  },
  optionContent: {
    flex: 1,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#000000',
  },
  optionTextSelected: {
    color: '#ffffff',
  },
  optionDescription: {
    fontSize: 14,
    color: '#000000',
    marginTop: 2,
    opacity: 0.7,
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
  textArea: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 12,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#000000',
    textAlignVertical: 'top' as const,
    minHeight: 80,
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
  loadingContainer: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
  },
};

export default KidCustomizationModal;
