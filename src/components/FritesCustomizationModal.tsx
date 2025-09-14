import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Alert } from 'react-native';
import { MenuItem } from '../types';
import { sauceApi } from '../services/api';

interface FritesCustomization {
  size: 'Petite' | 'Grande';
  sauce: string;
  specialRequest: string;
}

interface FritesCustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (cartItem: any) => void;
}

const FritesCustomizationModal: React.FC<FritesCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<FritesCustomization>({
    size: 'Petite',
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
    if (customization.size === 'Petite') {
      return (item as any).fritesPetitePrice || item.price || 0;
    } else {
      return (item as any).fritesGrandePrice || (item.price * 1.5) || 0;
    }
  };

  const handleAddToCart = () => {
    if (!customization.sauce) {
      Alert.alert('Validation Error', 'Please select a sauce');
      return;
    }

    const selectedSauce = sauces.find(s => s.name === customization.sauce);
    const finalPrice = calculatePrice();

    const cartItem = {
      ...item,
      price: finalPrice,
      name: `${item.name} (${customization.size})`,
      description: `${item.description} - Size: ${customization.size}, Sauce: ${customization.sauce}`,
      customizations: {
        size: customization.size,
        sauce: customization.sauce,
        sauceId: selectedSauce?._id,
        originalPrice: customization.size === 'Petite' ? 
          ((item as any).fritesPetitePrice || item.price) : 
          ((item as any).fritesGrandePrice || (item.price * 1.5)),
        specialRequest: customization.specialRequest
      }
    };

    console.log('Frites cart item being added:', cartItem);
    onAddToCart(cartItem);
    onClose();
  };

  if (!isOpen) return null;

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>🍟 CUSTOMIZE FRITES</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalBody}>
          {/* Item Info */}
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemDescription}>{item.description}</Text>
          </View>

          {/* Size Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Size *</Text>
            <View style={styles.sizeGrid}>
              <TouchableOpacity
                onPress={() => setCustomization(prev => ({ ...prev, size: 'Petite' }))}
                style={[
                  styles.sizeButton,
                  customization.size === 'Petite' && styles.sizeButtonSelected
                ]}
              >
                <Text style={styles.sizeButtonText}>Petite</Text>
                <Text style={styles.sizeButtonPrice}>
                  €{((item as any).fritesPetitePrice || item.price || 0).toFixed(2)}
                </Text>
              </TouchableOpacity>
              
              <TouchableOpacity
                onPress={() => setCustomization(prev => ({ ...prev, size: 'Grande' }))}
                style={[
                  styles.sizeButton,
                  customization.size === 'Grande' && styles.sizeButtonSelected
                ]}
              >
                <Text style={styles.sizeButtonText}>Grande</Text>
                <Text style={styles.sizeButtonPrice}>
                  €{((item as any).fritesGrandePrice || (item.price * 1.5) || 0).toFixed(2)}
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Sauce Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Sauce *</Text>
            <View style={styles.sauceContainer}>
              <View style={styles.pickerContainer}>
                <Text style={styles.pickerLabel}>Select Sauce:</Text>
                <View style={styles.pickerWrapper}>
                  <View style={styles.customSelect}>
                    <Text style={[
                      styles.selectText,
                      !customization.sauce && styles.placeholderText
                    ]}>
                      {loading ? 'Loading sauces...' : 
                       customization.sauce || 'Choose a sauce...'}
                    </Text>
                    <Text style={styles.selectArrow}>▼</Text>
                  </View>
                </View>
              </View>
              
              <View style={styles.sauceGrid}>
                {sauces.map((sauce) => (
                  <TouchableOpacity
                    key={sauce._id}
                    onPress={() => setCustomization(prev => ({ ...prev, sauce: sauce.name }))}
                    style={[
                      styles.sauceButton,
                      customization.sauce === sauce.name && styles.sauceButtonSelected
                    ]}
                  >
                    <Text style={[
                      styles.sauceButtonText,
                      customization.sauce === sauce.name && styles.sauceButtonTextSelected
                    ]}>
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
              placeholder="Any special instructions or requests..."
              value={customization.specialRequest}
              onChangeText={(text) => setCustomization(prev => ({ ...prev, specialRequest: text }))}
              style={styles.textInput}
              multiline
              numberOfLines={3}
            />
          </View>

          {/* Total Price Display */}
          <View style={styles.totalPriceContainer}>
            <Text style={styles.totalPriceLabel}>Total Price</Text>
            <Text style={styles.totalPriceValue}>€{calculatePrice().toFixed(2)}</Text>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleAddToCart}
            style={[
              styles.addToCartButton,
              (!customization.sauce || loading) && styles.addToCartButtonDisabled
            ]}
            disabled={!customization.sauce || loading}
          >
            <Text style={styles.addToCartButtonText}>
              {loading ? 'Loading...' : 'Add to Cart'}
            </Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.8)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 1000,
  },
  modalContainer: {
    backgroundColor: '#ffffff',
    borderRadius: 20,
    width: '98%',
    maxWidth: 480,
    height: '85%',
    maxHeight: 800,
    overflow: 'hidden',
    borderWidth: 3,
    borderColor: '#000000',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 12,
    },
    shadowOpacity: 0.4,
    shadowRadius: 20,
    elevation: 20,
  },
  modalHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 28,
    backgroundColor: '#000000',
    borderBottomWidth: 3,
    borderBottomColor: '#000000',
    minHeight: 80,
  },
  modalTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1.5,
  },
  closeButton: {
    width: 50,
    height: 50,
    justifyContent: 'center',
    alignItems: 'center',
    borderRadius: 25,
    backgroundColor: '#ffffff',
  },
  closeButtonText: {
    fontSize: 28,
    color: '#000000',
    fontWeight: 'bold',
  },
  modalBody: {
    flex: 1,
    padding: 28,
    backgroundColor: '#ffffff',
  },
  itemInfo: {
    marginBottom: 24,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e5e5',
  },
  itemName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    letterSpacing: 0.5,
  },
  itemDescription: {
    fontSize: 15,
    color: '#666666',
    lineHeight: 22,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 20,
    letterSpacing: 0.8,
  },
  sizeGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  sizeButton: {
    flex: 1,
    padding: 24,
    borderRadius: 18,
    borderWidth: 4,
    borderColor: '#e5e5e5',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 6,
    minHeight: 100,
  },
  sizeButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#f0f0f0',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  sizeButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    letterSpacing: 0.8,
  },
  sizeButtonPrice: {
    fontSize: 18,
    color: '#666666',
    fontWeight: '700',
  },
  sauceContainer: {
    gap: 16,
  },
  pickerContainer: {
    marginBottom: 12,
  },
  pickerLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 12,
    letterSpacing: 0.5,
  },
  pickerWrapper: {
    borderWidth: 2,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    backgroundColor: '#ffffff',
  },
  customSelect: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    backgroundColor: '#ffffff',
  },
  selectText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '500',
  },
  placeholderText: {
    color: '#999999',
  },
  selectArrow: {
    fontSize: 16,
    color: '#000000',
    fontWeight: 'bold',
  },
  sauceGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  sauceButton: {
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderRadius: 30,
    borderWidth: 3,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 4,
    minHeight: 50,
  },
  sauceButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  sauceButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  sauceButtonTextSelected: {
    color: '#ffffff',
  },
  textInput: {
    borderWidth: 2,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    padding: 16,
    fontSize: 16,
    color: '#000000',
    textAlignVertical: 'top',
    minHeight: 100,
    backgroundColor: '#ffffff',
    fontWeight: '500',
  },
  totalPriceContainer: {
    backgroundColor: '#000000',
    padding: 24,
    borderRadius: 18,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 20,
    borderWidth: 3,
    borderColor: '#000000',
    minHeight: 80,
  },
  totalPriceLabel: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 0.8,
  },
  totalPriceValue: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1.5,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 20,
    padding: 28,
    backgroundColor: '#ffffff',
    borderTopWidth: 3,
    borderTopColor: '#000000',
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 20,
    borderRadius: 15,
    borderWidth: 4,
    borderColor: '#000000',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    minHeight: 60,
  },
  cancelButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 1.2,
  },
  addToCartButton: {
    flex: 1,
    paddingVertical: 20,
    borderRadius: 15,
    backgroundColor: '#000000',
    alignItems: 'center',
    borderWidth: 4,
    borderColor: '#000000',
    minHeight: 60,
  },
  addToCartButtonDisabled: {
    backgroundColor: '#666666',
    borderColor: '#666666',
  },
  addToCartButtonText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#ffffff',
    letterSpacing: 1.2,
  },
});

export default FritesCustomizationModal;
