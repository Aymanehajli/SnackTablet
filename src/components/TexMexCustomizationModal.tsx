import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { MenuItem } from '../types';
import { sauceApi } from '../services/api';

interface TexMexCustomizationModalProps {
  isOpen: boolean;
  onClose: () => void;
  item: any;
  onAddToCart: (cartItem: any) => void;
}

interface TexMexCustomization {
  size: '4' | '6' | '8';
  sauce: string;
  specialRequest: string;
}

const TexMexCustomizationModal: React.FC<TexMexCustomizationModalProps> = ({
  isOpen,
  onClose,
  item,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<TexMexCustomization>({
    size: '4',
    sauce: '',
    specialRequest: ''
  });

  // Set default size to the first available size with a price
  useEffect(() => {
    if (item.texMexSizes) {
      const availableSizes = ['4', '6', '8'].filter(size => {
        const sizeKey = `size${size}` as keyof typeof item.texMexSizes;
        return item.texMexSizes?.[sizeKey]?.price;
      });
      
      if (availableSizes.length > 0 && !availableSizes.includes(customization.size)) {
        setCustomization(prev => ({ ...prev, size: availableSizes[0] as '4' | '6' | '8' }));
      }
    }
  }, [item.texMexSizes]);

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
      setSauces(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching sauces:', error);
      setSauces([]);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    if (!item.texMexSizes) return 0;
    
    const sizeKey = `size${customization.size}` as keyof typeof item.texMexSizes;
    const sizeData = item.texMexSizes[sizeKey];
    
    if (sizeData && sizeData.price) {
      return sizeData.price;
    }
    
    return 0;
  };

  const handleAddToCart = () => {
    // Check if selected size has a price
    const sizeKey = `size${customization.size}` as keyof typeof item.texMexSizes;
    if (!item.texMexSizes?.[sizeKey]?.price) {
      Alert.alert('Invalid Size', 'Please select a valid size');
      return;
    }
    
    if (!customization.sauce) {
      Alert.alert('Sauce Required', 'Please select a sauce');
      return;
    }

    const selectedSauce = sauces.find(sauce => sauce._id === customization.sauce);
    const finalPrice = calculatePrice();
    
    const cartItem = {
      ...item,
      price: finalPrice,
      name: `${item.name} (Size ${customization.size})`,
      description: item.description,
      customizations: {
        size: customization.size,
        sauce: selectedSauce?.name || 'Unknown Sauce',
        originalPrice: finalPrice,
        specialRequest: customization.specialRequest
      }
    };

    console.log('Tex-Mex cart item being added:', cartItem);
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
            <Text style={styles.subtitle}>Choose your perfect Tex-Mex</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Size Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Size</Text>
            {(() => {
              const availableSizes = ['4', '6', '8'].filter(size => {
                const sizeKey = `size${size}` as keyof typeof item.texMexSizes;
                return item.texMexSizes?.[sizeKey]?.price;
              });
              
              if (availableSizes.length === 0) {
                return (
                  <View style={styles.noSizesContainer}>
                    <Text style={styles.noSizesText}>No sizes available for this item.</Text>
                  </View>
                );
              }
              
              return (
                <View style={styles.sizeGrid}>
                  {availableSizes.map((size) => {
                    const sizeKey = `size${size}` as keyof typeof item.texMexSizes;
                    const sizeData = item.texMexSizes?.[sizeKey];
                    
                    return (
                      <TouchableOpacity
                        key={size}
                        style={[
                          styles.sizeButton,
                          customization.size === size && styles.sizeButtonSelected
                        ]}
                        onPress={() => setCustomization(prev => ({ ...prev, size: size as '4' | '6' | '8' }))}
                      >
                        <Text style={[
                          styles.sizeButtonText,
                          customization.size === size && styles.sizeButtonTextSelected
                        ]}>
                          Size {size}
                        </Text>
                        <Text style={[
                          styles.sizeButtonPrice,
                          customization.size === size && styles.sizeButtonPriceSelected
                        ]}>
                          €{sizeData?.price.toFixed(2)}
                        </Text>
                      </TouchableOpacity>
                    );
                  })}
                </View>
              );
            })()}
          </View>

          {/* Sauce Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Sauce</Text>
            <View style={styles.sauceGrid}>
              {loading ? (
                <View style={styles.loadingContainer}>
                  <ActivityIndicator color="#000000" size="small" />
                  <Text style={styles.loadingText}>Loading sauces...</Text>
                </View>
              ) : (
                sauces.map((sauce) => (
                  <TouchableOpacity
                    key={sauce._id}
                    style={[
                      styles.sauceButton,
                      customization.sauce === sauce._id && styles.sauceButtonSelected
                    ]}
                    onPress={() => setCustomization(prev => ({ ...prev, sauce: sauce._id }))}
                  >
                    <Text style={[
                      styles.sauceButtonText,
                      customization.sauce === sauce._id && styles.sauceButtonTextSelected
                    ]}>
                      {sauce.name}
                    </Text>
                  </TouchableOpacity>
                ))
              )}
            </View>
          </View>

          {/* Price Display */}
          <View style={styles.priceCard}>
            <View style={styles.priceContent}>
              <Text style={styles.priceAmount}>€{calculatePrice().toFixed(2)}</Text>
              <Text style={styles.priceDetails}>
                Size {customization.size} • {sauces.find(s => s._id === customization.sauce)?.name || 'No sauce selected'}
              </Text>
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

          {/* Action Buttons */}
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={onClose}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[
                styles.addButton,
                (!customization.sauce || loading) && styles.addButtonDisabled
              ]}
              onPress={handleAddToCart}
              disabled={!customization.sauce || loading}
            >
              <Text style={styles.addButtonText}>Add to Cart</Text>
            </TouchableOpacity>
          </View>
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
  section: {
    marginBottom: 20,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    color: '#000000',
    marginBottom: 15,
  },
  noSizesContainer: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 12,
    alignItems: 'center' as const,
  },
  noSizesText: {
    fontSize: 16,
    color: '#000000',
    textAlign: 'center' as const,
  },
  sizeGrid: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  sizeButton: {
    flex: 1,
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    alignItems: 'center' as const,
  },
  sizeButtonSelected: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },
  sizeButtonText: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: '#000000',
    marginBottom: 4,
  },
  sizeButtonTextSelected: {
    color: '#ffffff',
  },
  sizeButtonPrice: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#000000',
  },
  sizeButtonPriceSelected: {
    color: '#ffffff',
  },
  sauceGrid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 10,
  },
  sauceButton: {
    flex: 1,
    minWidth: '45%',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    alignItems: 'center' as const,
  },
  sauceButtonSelected: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },
  sauceButtonText: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: '#000000',
    textAlign: 'center' as const,
  },
  sauceButtonTextSelected: {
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
  priceCard: {
    backgroundColor: '#f5f5f5',
    padding: 20,
    borderRadius: 12,
    marginBottom: 20,
    alignItems: 'center' as const,
  },
  priceContent: {
    alignItems: 'center' as const,
  },
  priceAmount: {
    fontSize: 28,
    fontWeight: 'bold' as const,
    color: '#000000',
    marginBottom: 4,
  },
  priceDetails: {
    fontSize: 14,
    color: '#000000',
    textAlign: 'center' as const,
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
  actionButtons: {
    flexDirection: 'row' as const,
    gap: 15,
    marginBottom: 20,
  },
  cancelButton: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    alignItems: 'center' as const,
  },
  cancelButtonText: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: '#000000',
  },
  addButton: {
    flex: 1,
    paddingVertical: 15,
    paddingHorizontal: 20,
    borderRadius: 12,
    backgroundColor: '#000000',
    alignItems: 'center' as const,
  },
  addButtonDisabled: {
    backgroundColor: '#666666',
  },
  addButtonText: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: '#ffffff',
  },
};

export default TexMexCustomizationModal;
