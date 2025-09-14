import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, TextInput, Alert, ActivityIndicator } from 'react-native';
import { MenuItem } from '../types';
import { sauceApi, drinkApi, supplementApi } from '../services/api';

interface NaanCustomization {
  sauces: string[];
  salad: {
    tomato: boolean;
    onion: boolean;
    salade: boolean;
  };
  menu: boolean;
  fries: string;
  drink: string;
  supplements: string[];
  specialRequest: string;
}

interface NaanCustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: any) => void;
}

const NaanCustomizationModal: React.FC<NaanCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<NaanCustomization>({
    sauces: [],
    salad: {
      tomato: false,
      onion: false,
      salade: false
    },
    menu: false,
    fries: '',
    drink: '',
    supplements: [],
    specialRequest: ''
  });
  const [sauces, setSauces] = useState<any[]>([]);
  const [drinks, setDrinks] = useState<any[]>([]);
  const [supplements, setSupplements] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchSauces();
      fetchDrinks();
      fetchSupplements();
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

  const fetchDrinks = async () => {
    setLoading(true);
    try {
      const response = await drinkApi.getAll();
      setDrinks(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching drinks:', error);
      setDrinks([]);
    } finally {
      setLoading(false);
    }
  };

  const fetchSupplements = async () => {
    setLoading(true);
    try {
      const response = await supplementApi.getAll();
      setSupplements(Array.isArray(response) ? response : []);
    } catch (error) {
      console.error('Error fetching supplements:', error);
      setSupplements([]);
    } finally {
      setLoading(false);
    }
  };

  const handleSauceToggle = (sauceId: string) => {
    setCustomization(prev => ({
      ...prev,
      sauces: prev.sauces.includes(sauceId)
        ? prev.sauces.filter(id => id !== sauceId)
        : prev.sauces.length < 2
        ? [...prev.sauces, sauceId]
        : prev.sauces
    }));
  };

  const handleSaladToggle = (type: 'tomato' | 'onion' | 'salade') => {
    setCustomization(prev => ({
      ...prev,
      salad: {
        ...prev.salad,
        [type]: !prev.salad[type]
      }
    }));
  };

  const handleSupplementToggle = (supplementId: string) => {
    setCustomization(prev => ({
      ...prev,
      supplements: prev.supplements.includes(supplementId)
        ? prev.supplements.filter(id => id !== supplementId)
        : [...prev.supplements, supplementId]
    }));
  };

  const calculatePrice = () => {
    let totalPrice = customization.menu ? (item.menuPrice || item.price) : item.price;

    // Add sauce costs (if any)
    const selectedSauces = sauces.filter(sauce => customization.sauces.includes(sauce._id));
    const sauceCost = selectedSauces.reduce((sum, sauce) => sum + (sauce.price || 0), 0);
    totalPrice += sauceCost;

    // Add supplement costs
    const selectedSupplements = supplements.filter(supp => customization.supplements.includes(supp._id));
    const supplementCost = selectedSupplements.reduce((sum, supp) => sum + (supp.price || 0), 0);
    totalPrice += supplementCost;

    return totalPrice;
  };

  const handleAddToCart = () => {
    if (customization.menu && (!customization.fries || !customization.drink)) {
      Alert.alert('Sélection Menu Requise', 'Veuillez sélectionner les frites et la boisson pour l\'option menu');
      return;
    }

    const selectedSauces = sauces.filter(sauce => customization.sauces.includes(sauce._id));
    const selectedDrink = drinks.find(drink => drink._id === customization.drink);
    const selectedSupplements = supplements.filter(supp => customization.supplements.includes(supp._id));

    const finalPrice = calculatePrice();
    const baseName = customization.menu ? `${item.name} (Menu)` : item.name;

    const cartItem = {
      ...item,
      price: finalPrice,
      name: baseName,
      description: item.description,
      customizations: {
        sauces: selectedSauces.map(s => s.name),
        salad: customization.salad,
        menu: customization.menu,
        fries: customization.fries,
        drink: selectedDrink?.name,
        supplements: selectedSupplements.map(s => s.name),
        originalPrice: item.price,
        menuPrice: item.menuPrice,
        specialRequest: customization.specialRequest
      }
    };

    console.log('Naan cart item being added:', cartItem);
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
            <Text style={styles.title}>Personnaliser {item.name}</Text>
            <Text style={styles.subtitle}>Construisez votre naan parfait</Text>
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
                <Text style={styles.basePrice}>€{item.price.toFixed(2)}</Text>
                {item.menuPrice && (
                  <Text style={styles.menuPrice}>Prix Menu: €{item.menuPrice.toFixed(2)}</Text>
                )}
              </View>
              <View style={styles.priceIcon}>
                <Text style={styles.iconText}>✓</Text>
              </View>
            </View>
          </View>

          {/* Menu Option */}
          <View style={styles.section}>
            <TouchableOpacity
              style={styles.checkboxRow}
              onPress={() => setCustomization(prev => ({ ...prev, menu: !prev.menu }))}
            >
              <View style={[styles.checkbox, customization.menu && styles.checkboxChecked]}>
                {customization.menu && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.checkboxLabel}>Menu (avec frites et boisson)</Text>
            </TouchableOpacity>
          </View>

          {/* Menu Options */}
          {customization.menu && (
            <View style={styles.menuOptions}>
              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Sélectionner les Frites *</Text>
                <View style={styles.selectContainer}>
                  <TextInput
                    style={styles.selectInput}
                    value={customization.fries}
                    placeholder="Choose fries..."
                    editable={false}
                  />
                  <View style={styles.selectOptions}>
                    <TouchableOpacity
                      style={[styles.selectOption, customization.fries === 'Ziggy Fries' && styles.selectOptionSelected]}
                      onPress={() => setCustomization(prev => ({ ...prev, fries: 'Ziggy Fries' }))}
                    >
                      <Text style={[styles.selectOptionText, customization.fries === 'Ziggy Fries' && styles.selectOptionTextSelected]}>
                        Ziggy Fries
                      </Text>
                    </TouchableOpacity>
                    <TouchableOpacity
                      style={[styles.selectOption, customization.fries === 'Normal' && styles.selectOptionSelected]}
                      onPress={() => setCustomization(prev => ({ ...prev, fries: 'Normal' }))}
                    >
                      <Text style={[styles.selectOptionText, customization.fries === 'Normal' && styles.selectOptionTextSelected]}>
                        Normal
                      </Text>
                    </TouchableOpacity>
                  </View>
                </View>
              </View>

              <View style={styles.inputGroup}>
                <Text style={styles.inputLabel}>Sélectionner la Boisson *</Text>
                <View style={styles.selectContainer}>
                  <TextInput
                    style={styles.selectInput}
                    value={drinks.find(d => d._id === customization.drink)?.name || ''}
                    placeholder="Choose a drink..."
                    editable={false}
                  />
                  <View style={styles.selectOptions}>
                    {Array.isArray(drinks) && drinks.map((drink) => (
                      <TouchableOpacity
                        key={drink._id}
                        style={[styles.selectOption, customization.drink === drink._id && styles.selectOptionSelected]}
                        onPress={() => setCustomization(prev => ({ ...prev, drink: drink._id }))}
                      >
                        <Text style={[styles.selectOptionText, customization.drink === drink._id && styles.selectOptionTextSelected]}>
                          {drink.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            </View>
          )}

          {/* Sauce Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sélectionner les Sauces (Max 2)</Text>
            <View style={styles.optionsList}>
              {Array.isArray(sauces) && sauces.map((sauce) => (
                <TouchableOpacity
                  key={sauce._id}
                  style={[
                    styles.optionItem,
                    customization.sauces.includes(sauce._id) && styles.optionItemSelected,
                    customization.sauces.length >= 2 && !customization.sauces.includes(sauce._id) && styles.optionItemDisabled
                  ]}
                  onPress={() => handleSauceToggle(sauce._id)}
                  disabled={customization.sauces.length >= 2 && !customization.sauces.includes(sauce._id)}
                >
                  <View style={[styles.checkbox, customization.sauces.includes(sauce._id) && styles.checkboxChecked]}>
                    {customization.sauces.includes(sauce._id) && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View style={styles.optionContent}>
                    <Text style={[styles.optionText, customization.sauces.includes(sauce._id) && styles.optionTextSelected]}>
                      {sauce.name}
                    </Text>
                    {sauce.price && (
                      <Text style={styles.optionPrice}>+€{sauce.price.toFixed(2)}</Text>
                    )}
                    {customization.sauces.length >= 2 && !customization.sauces.includes(sauce._id) && (
                      <Text style={styles.disabledText}>Maximum 2 sauces allowed</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Salad Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Salad Options</Text>
            <View style={styles.optionsList}>
              {['tomato', 'onion', 'salade'].map((type) => (
                <TouchableOpacity
                  key={type}
                  style={[
                    styles.optionItem,
                    customization.salad[type as keyof typeof customization.salad] && styles.optionItemSelected
                  ]}
                  onPress={() => handleSaladToggle(type as 'tomato' | 'onion' | 'salade')}
                >
                  <View style={[styles.checkbox, customization.salad[type as keyof typeof customization.salad] && styles.checkboxChecked]}>
                    {customization.salad[type as keyof typeof customization.salad] && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <Text style={[styles.optionText, customization.salad[type as keyof typeof customization.salad] && styles.optionTextSelected]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Supplements */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Supplements</Text>
            <View style={styles.optionsList}>
              {Array.isArray(supplements) && supplements.map((supplement) => (
                <TouchableOpacity
                  key={supplement._id}
                  style={[
                    styles.optionItem,
                    customization.supplements.includes(supplement._id) && styles.optionItemSelected
                  ]}
                  onPress={() => handleSupplementToggle(supplement._id)}
                >
                  <View style={[styles.checkbox, customization.supplements.includes(supplement._id) && styles.checkboxChecked]}>
                    {customization.supplements.includes(supplement._id) && <Text style={styles.checkmark}>✓</Text>}
                  </View>
                  <View style={styles.optionContent}>
                    <Text style={[styles.optionText, customization.supplements.includes(supplement._id) && styles.optionTextSelected]}>
                      {supplement.name}
                    </Text>
                    {supplement.price && (
                      <Text style={styles.optionPrice}>+€{supplement.price.toFixed(2)}</Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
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
              (customization.menu && (!customization.fries || !customization.drink)) && styles.addButtonDisabled
            ]}
            onPress={handleAddToCart}
            disabled={customization.menu && (!customization.fries || !customization.drink) || loading}
          >
            {loading ? (
              <View style={styles.loadingContainer}>
                <ActivityIndicator color="#ffffff" size="small" />
                <Text style={styles.addButtonText}>Loading...</Text>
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
  menuPrice: {
    fontSize: 14,
    color: '#000000',
    marginTop: 2,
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
  checkboxRow: {
    flexDirection: 'row' as const,
    alignItems: 'center' as const,
    paddingVertical: 10,
  },
  checkbox: {
    width: 20,
    height: 20,
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 4,
    marginRight: 15,
    justifyContent: 'center' as const,
    alignItems: 'center' as const,
  },
  checkboxChecked: {
    backgroundColor: '#000000',
  },
  checkmark: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold' as const,
  },
  checkboxLabel: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#000000',
  },
  menuOptions: {
    backgroundColor: '#f5f5f5',
    padding: 15,
    borderRadius: 12,
    marginTop: 10,
  },
  inputGroup: {
    marginBottom: 15,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#000000',
    marginBottom: 8,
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
  optionItemDisabled: {
    opacity: 0.5,
  },
  optionContent: {
    flex: 1,
    marginLeft: 15,
  },
  optionText: {
    fontSize: 16,
    fontWeight: '500' as const,
    color: '#000000',
  },
  optionTextSelected: {
    color: '#ffffff',
  },
  optionPrice: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#000000',
    marginTop: 2,
  },
  disabledText: {
    fontSize: 12,
    color: '#666666',
    marginTop: 2,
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

export default NaanCustomizationModal;
