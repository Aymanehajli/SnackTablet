import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Alert } from 'react-native';
import { MenuItem } from '../types';
import { viandeApi, sauceApi } from '../services/api';

interface GratinCustomization {
  meat: string;
  sauce: string;
  specialRequest: string;
}

interface GratinCustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: any) => void;
}

const GratinCustomizationModal: React.FC<GratinCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<GratinCustomization>({
    meat: '',
    sauce: '',
    specialRequest: ''
  });
  const [viandes, setViandes] = useState<any[]>([]);
  const [sauces, setSauces] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [viandesRes, saucesRes] = await Promise.all([
        viandeApi.getAll(),
        sauceApi.getAll()
      ]);
      setViandes(Array.isArray(viandesRes) ? viandesRes : []);
      setSauces(Array.isArray(saucesRes) ? saucesRes : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    // Note: Viandes and Sauces don't have price fields in the database
    // So we only use the base price from the item
    return item.price;
  };

  const handleAddToCart = () => {
    if (!customization.meat || !customization.sauce) {
      Alert.alert('Sélection Requise', 'Veuillez sélectionner une viande et une sauce');
      return;
    }

    const selectedMeat = viandes.find(v => v._id === customization.meat);
    const selectedSauce = sauces.find(s => s._id === customization.sauce);
    const finalPrice = calculatePrice();

    const cartItem = {
      ...item,
      price: finalPrice,
      name: `${item.name} (${selectedMeat?.name}, ${selectedSauce?.name})`,
      description: `${item.description} - Meat: ${selectedMeat?.name}, Sauce: ${selectedSauce?.name}`,
      customizations: {
        meat: selectedMeat?.name,
        sauce: selectedSauce?.name,
        meatId: customization.meat,
        sauceId: customization.sauce,
        originalPrice: item.price,
        specialRequest: customization.specialRequest
      }
    };

    console.log('Gratin cart item being added:', cartItem);
    onAddToCart(cartItem);
    onClose();
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <View style={styles.modalOverlay}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Chargement des options de personnalisation...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>🍽️ PERSONNALISER GRATIN</Text>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.modalBody}>
          {/* Item Info */}
          <View style={styles.itemInfo}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemDescription}>Choisissez votre viande et sauce</Text>
          </View>

          {/* Price Display */}
          <View style={styles.priceDisplay}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Prix de Base:</Text>
              <Text style={styles.basePrice}>€{item.price.toFixed(2)}</Text>
            </View>
          </View>

          {/* Meat Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sélectionner la Viande *</Text>
            <View style={styles.selectionGrid}>
              {viandes.map(viande => (
                <TouchableOpacity
                  key={viande._id}
                  onPress={() => setCustomization(prev => ({ ...prev, meat: viande._id }))}
                  style={[
                    styles.selectionButton,
                    customization.meat === viande._id && styles.selectionButtonSelected
                  ]}
                >
                  <Text style={[
                    styles.selectionButtonText,
                    customization.meat === viande._id && styles.selectionButtonTextSelected
                  ]}>
                    {viande.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Sauce Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sélectionner la Sauce *</Text>
            <View style={styles.selectionGrid}>
              {sauces.map(sauce => (
                <TouchableOpacity
                  key={sauce._id}
                  onPress={() => setCustomization(prev => ({ ...prev, sauce: sauce._id }))}
                  style={[
                    styles.selectionButton,
                    customization.sauce === sauce._id && styles.selectionButtonSelected
                  ]}
                >
                  <Text style={[
                    styles.selectionButtonText,
                    customization.sauce === sauce._id && styles.selectionButtonTextSelected
                  ]}>
                    {sauce.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Special Request */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Demande Spéciale (Optionnel)</Text>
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
            <Text style={styles.totalPriceLabel}>Prix Total</Text>
            <Text style={styles.totalPriceValue}>€{calculatePrice().toFixed(2)}</Text>
          </View>
        </ScrollView>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity onPress={onClose} style={styles.cancelButton}>
            <Text style={styles.cancelButtonText}>Annuler</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={handleAddToCart}
            style={[
              styles.addToCartButton,
              (!customization.meat || !customization.sauce) && styles.addToCartButtonDisabled
            ]}
            disabled={!customization.meat || !customization.sauce}
          >
            <Text style={styles.addToCartButtonText}>
              Add to Cart - €{calculatePrice().toFixed(2)}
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
  loadingContainer: {
    backgroundColor: '#ffffff',
    padding: 40,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#000000',
  },
  loadingText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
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
  priceDisplay: {
    backgroundColor: '#f8f8f8',
    padding: 20,
    borderRadius: 16,
    marginBottom: 24,
    borderWidth: 2,
    borderColor: '#e5e5e5',
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  priceLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
  basePrice: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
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
  selectionGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  selectionButton: {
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
    alignItems: 'center',
    justifyContent: 'center',
  },
  selectionButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  selectionButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  selectionButtonTextSelected: {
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
    marginTop: 16,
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

export default GratinCustomizationModal;
