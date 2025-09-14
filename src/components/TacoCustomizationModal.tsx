import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, Modal, ScrollView, Alert, ActivityIndicator } from 'react-native';
import { MenuItem } from '../types';
import { sauceApi, supplementApi, viandeApi, drinkApi } from '../services/api';

interface TacoCustomization {
  size: 'S' | 'M' | 'L' | 'XL' | 'XXL';
  meats: string[];
  sauces: string[];
  supplements: string[];
  combo: boolean;
  fries: string;
  drink: string;
  specialRequest: string;
}

interface TacoCustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: any) => void;
}

const TacoCustomizationModal: React.FC<TacoCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<TacoCustomization>({
    size: 'M',
    meats: [],
    sauces: [],
    supplements: [],
    combo: false,
    fries: '',
    drink: '',
    specialRequest: ''
  });
  const [sauces, setSauces] = useState<any[]>([]);
  const [supplements, setSupplements] = useState<any[]>([]);
  const [viandes, setViandes] = useState<any[]>([]);
  const [drinks, setDrinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  const sizePricing = {
    'S': { price: 4, maxMeats: 1 },
    'M': { price: 6, maxMeats: 1 },
    'L': { price: 8, maxMeats: 2 },
    'XL': { price: 9, maxMeats: 3 },
    'XXL': { price: 12, maxMeats: 4 }
  };

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [saucesRes, supplementsRes, viandesRes, drinksRes] = await Promise.all([
        sauceApi.getAll(),
        supplementApi.getAll(),
        viandeApi.getAll(),
        drinkApi.getAll()
      ]);
      
      setSauces(Array.isArray(saucesRes) ? saucesRes : []);
      setSupplements(Array.isArray(supplementsRes) ? supplementsRes : []);
      setViandes(Array.isArray(viandesRes) ? viandesRes : []);
      setDrinks(Array.isArray(drinksRes) ? drinksRes : []);
    } catch (error) {
      console.error('Error fetching taco data:', error);
    } finally {
      setLoading(false);
    }
  };

  const calculatePrice = () => {
    let totalPrice = sizePricing[customization.size].price;
    
    // Add supplement costs
    const selectedSupplements = supplements.filter(supp => 
      customization.supplements.includes(supp._id)
    );
    const supplementCost = selectedSupplements.reduce((sum, supp) => 
      sum + (supp.price || 0), 0
    );
    totalPrice += supplementCost;
    
    // Add combo cost
    if (customization.combo) {
      totalPrice += 2.50;
    }
    
    return totalPrice;
  };

  const handleSizeChange = (size: 'S' | 'M' | 'L' | 'XL' | 'XXL') => {
    const maxMeats = sizePricing[size].maxMeats;
    setCustomization(prev => ({
      ...prev,
      size,
      meats: prev.meats.slice(0, maxMeats) // Trim meats if exceeding new limit
    }));
  };

  const handleMeatToggle = (meatId: string) => {
    const maxMeats = sizePricing[customization.size].maxMeats;
    setCustomization(prev => ({
      ...prev,
      meats: prev.meats.includes(meatId)
        ? prev.meats.filter(id => id !== meatId)
        : prev.meats.length < maxMeats
          ? [...prev.meats, meatId]
          : prev.meats
    }));
  };

  const handleSauceToggle = (sauceId: string) => {
    setCustomization(prev => ({
      ...prev,
      sauces: prev.sauces.includes(sauceId)
        ? prev.sauces.filter(id => id !== sauceId)
        : [...prev.sauces, sauceId]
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

  const handleAddToCart = () => {
    if (customization.meats.length === 0) {
      Alert.alert('Sélection Requise', 'Veuillez sélectionner au moins une viande');
      return;
    }
    
    if (customization.combo && (!customization.fries || !customization.drink)) {
      Alert.alert('Sélection Combo Requise', 'Veuillez sélectionner les frites et la boisson pour l\'option combo');
      return;
    }

    const selectedMeats = viandes.filter(v => customization.meats.includes(v._id));
    const selectedSauces = sauces.filter(s => customization.sauces.includes(s._id));
    const selectedSupplements = supplements.filter(supp => 
      customization.supplements.includes(supp._id)
    );
    const selectedDrink = drinks.find(d => d._id === customization.drink);
    
    const finalPrice = calculatePrice();
    const baseName = customization.combo ? `${item.name} (${customization.size} Combo)` : `${item.name} (${customization.size})`;
    
    const cartItem = {
      ...item,
      price: finalPrice,
      name: baseName,
      description: `${item.description} - Size: ${customization.size}, Meats: ${selectedMeats.map(m => m.name).join(', ')}, Sauces: ${selectedSauces.map(s => s.name).join(', ')}, Supplements: ${selectedSupplements.map(s => s.name).join(', ')}${customization.combo ? `, Combo: ${customization.fries} + ${selectedDrink?.name}` : ''}`,
      customizations: {
        size: customization.size,
        meats: selectedMeats.map(m => m.name),
        sauces: selectedSauces.map(s => s.name),
        supplements: selectedSupplements.map(s => s.name),
        combo: customization.combo,
        fries: customization.fries,
        drink: selectedDrink?.name,
        originalPrice: item.price,
        specialRequest: customization.specialRequest
      }
    };

    console.log('Taco cart item being added:', cartItem);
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
            <Text style={styles.subtitle}>Construisez votre taco parfait</Text>
          </View>
          <TouchableOpacity onPress={onClose} style={styles.closeButton}>
            <Text style={styles.closeButtonText}>×</Text>
          </TouchableOpacity>
        </View>

        <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>
          {/* Size Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choisir la Taille *</Text>
            <View style={styles.sizeGrid}>
              {Object.entries(sizePricing).map(([size, data]) => (
                <TouchableOpacity
                  key={size}
                  style={[
                    styles.sizeOption,
                    customization.size === size && styles.sizeOptionSelected
                  ]}
                  onPress={() => handleSizeChange(size as any)}
                >
                  <Text style={[
                    styles.sizeText,
                    customization.size === size && styles.sizeTextSelected
                  ]}>
                    {size}
                  </Text>
                  <Text style={[
                    styles.sizePrice,
                    customization.size === size && styles.sizePriceSelected
                  ]}>
                    €{data.price}
                  </Text>
                  <Text style={[
                    styles.sizeDescription,
                    customization.size === size && styles.sizeDescriptionSelected
                  ]}>
                    {data.maxMeats} meat{data.maxMeats > 1 ? 's' : ''} max
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Meat Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>
              Select Meats * (Max {sizePricing[customization.size].maxMeats})
            </Text>
            <View style={styles.optionsGrid}>
              {viandes.map((viande) => (
                <TouchableOpacity
                  key={viande._id}
                  style={[
                    styles.optionButton,
                    customization.meats.includes(viande._id) && styles.optionButtonSelected,
                    customization.meats.length >= sizePricing[customization.size].maxMeats && 
                    !customization.meats.includes(viande._id) && styles.optionButtonDisabled
                  ]}
                  onPress={() => handleMeatToggle(viande._id)}
                  disabled={customization.meats.length >= sizePricing[customization.size].maxMeats && 
                           !customization.meats.includes(viande._id)}
                >
                  <Text style={[
                    styles.optionText,
                    customization.meats.includes(viande._id) && styles.optionTextSelected
                  ]}>
                    {viande.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Sauce Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Sélectionner les Sauces</Text>
            <View style={styles.optionsGrid}>
              {sauces.map((sauce) => (
                <TouchableOpacity
                  key={sauce._id}
                  style={[
                    styles.optionButton,
                    customization.sauces.includes(sauce._id) && styles.optionButtonSelected
                  ]}
                  onPress={() => handleSauceToggle(sauce._id)}
                >
                  <Text style={[
                    styles.optionText,
                    customization.sauces.includes(sauce._id) && styles.optionTextSelected
                  ]}>
                    {sauce.name}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Supplement Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Ajouter des Suppléments</Text>
            <View style={styles.optionsGrid}>
              {supplements.map((supplement) => (
                <TouchableOpacity
                  key={supplement._id}
                  style={[
                    styles.optionButton,
                    customization.supplements.includes(supplement._id) && styles.optionButtonSelected
                  ]}
                  onPress={() => handleSupplementToggle(supplement._id)}
                >
                  <View style={styles.supplementContent}>
                    <Text style={[
                      styles.optionText,
                      customization.supplements.includes(supplement._id) && styles.optionTextSelected
                    ]}>
                      {supplement.name}
                    </Text>
                    {supplement.price && (
                      <Text style={[
                        styles.supplementPrice,
                        customization.supplements.includes(supplement._id) && styles.supplementPriceSelected
                      ]}>
                        +€{supplement.price.toFixed(2)}
                      </Text>
                    )}
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Combo Option */}
          <View style={styles.section}>
            <TouchableOpacity
              style={[
                styles.comboOption,
                customization.combo && styles.comboOptionSelected
              ]}
              onPress={() => setCustomization(prev => ({ ...prev, combo: !prev.combo }))}
            >
              <View style={styles.comboContent}>
                <Text style={[
                  styles.comboTitle,
                  customization.combo && styles.comboTitleSelected
                ]}>
                  Make it a Combo (+€2.50)
                </Text>
                <Text style={[
                  styles.comboDescription,
                  customization.combo && styles.comboDescriptionSelected
                ]}>
                  Includes fries and drink
                </Text>
              </View>
            </TouchableOpacity>

            {/* Combo Options */}
            {customization.combo && (
              <View style={styles.comboDetails}>
                <View style={styles.comboSubsection}>
                  <Text style={styles.comboSubtitle}>Sélection de Frites *</Text>
                  <View style={styles.comboOptions}>
                    {['Normal Fries', 'Ziggy Fries'].map((fries) => (
                      <TouchableOpacity
                        key={fries}
                        style={[
                          styles.comboOptionButton,
                          customization.fries === fries && styles.comboOptionButtonSelected
                        ]}
                        onPress={() => setCustomization(prev => ({ ...prev, fries }))}
                      >
                        <Text style={[
                          styles.comboOptionText,
                          customization.fries === fries && styles.comboOptionTextSelected
                        ]}>
                          {fries}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.comboSubsection}>
                  <Text style={styles.comboSubtitle}>Sélection de Boisson *</Text>
                  <View style={styles.drinkOptions}>
                    {drinks.map((drink) => (
                      <TouchableOpacity
                        key={drink._id}
                        style={[
                          styles.comboOptionButton,
                          customization.drink === drink._id && styles.comboOptionButtonSelected
                        ]}
                        onPress={() => setCustomization(prev => ({ ...prev, drink: drink._id }))}
                      >
                        <Text style={[
                          styles.comboOptionText,
                          customization.drink === drink._id && styles.comboOptionTextSelected
                        ]}>
                          {drink.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>
              </View>
            )}
          </View>

          {/* Special Request */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Demande Spéciale (Optionnel)</Text>
            <View style={styles.textInputContainer}>
              <Text style={styles.textInputPlaceholder}>
                Any special instructions or requests...
              </Text>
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
              (customization.meats.length === 0 || 
               (customization.combo && (!customization.fries || !customization.drink)) ||
               loading) && styles.addButtonDisabled
            ]}
            onPress={handleAddToCart}
            disabled={customization.meats.length === 0 || 
                     (customization.combo && (!customization.fries || !customization.drink)) ||
                     loading}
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
  section: {
    marginBottom: 25,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    color: '#000000',
    marginBottom: 15,
  },
  sizeGrid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 10,
  },
  sizeOption: {
    flex: 1,
    minWidth: '18%',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000000',
    alignItems: 'center' as const,
    backgroundColor: '#ffffff',
  },
  sizeOptionSelected: {
    backgroundColor: '#000000',
  },
  sizeText: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    color: '#000000',
  },
  sizeTextSelected: {
    color: '#ffffff',
  },
  sizePrice: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: '#000000',
    marginTop: 5,
  },
  sizePriceSelected: {
    color: '#ffffff',
  },
  sizeDescription: {
    fontSize: 12,
    color: '#000000',
    marginTop: 2,
    textAlign: 'center' as const,
  },
  sizeDescriptionSelected: {
    color: '#ffffff',
  },
  optionsGrid: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 10,
  },
  optionButton: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
    minWidth: '30%',
  },
  optionButtonSelected: {
    backgroundColor: '#000000',
  },
  optionButtonDisabled: {
    opacity: 0.5,
  },
  optionText: {
    fontSize: 14,
    fontWeight: '500' as const,
    color: '#000000',
    textAlign: 'center' as const,
  },
  optionTextSelected: {
    color: '#ffffff',
  },
  supplementContent: {
    alignItems: 'center' as const,
  },
  supplementPrice: {
    fontSize: 12,
    color: '#000000',
    marginTop: 2,
  },
  supplementPriceSelected: {
    color: '#ffffff',
  },
  comboOption: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
  },
  comboOptionSelected: {
    backgroundColor: '#000000',
  },
  comboContent: {
    alignItems: 'center' as const,
  },
  comboTitle: {
    fontSize: 18,
    fontWeight: 'bold' as const,
    color: '#000000',
  },
  comboTitleSelected: {
    color: '#ffffff',
  },
  comboDescription: {
    fontSize: 14,
    color: '#000000',
    marginTop: 5,
  },
  comboDescriptionSelected: {
    color: '#ffffff',
  },
  comboDetails: {
    marginTop: 15,
    padding: 15,
    backgroundColor: '#f5f5f5',
    borderRadius: 8,
  },
  comboSubsection: {
    marginBottom: 15,
  },
  comboSubtitle: {
    fontSize: 16,
    fontWeight: 'bold' as const,
    color: '#000000',
    marginBottom: 10,
  },
  comboOptions: {
    flexDirection: 'row' as const,
    gap: 10,
  },
  comboOptionButton: {
    flex: 1,
    padding: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
  },
  comboOptionButtonSelected: {
    backgroundColor: '#000000',
  },
  comboOptionText: {
    fontSize: 14,
    color: '#000000',
    textAlign: 'center' as const,
  },
  comboOptionTextSelected: {
    color: '#ffffff',
  },
  drinkOptions: {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    gap: 10,
  },
  textInputContainer: {
    padding: 15,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
  },
  textInputPlaceholder: {
    fontSize: 14,
    color: '#666666',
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
    justifyContent: 'center' as const,
  },
};

export default TacoCustomizationModal;
