import React, { useState, useEffect } from 'react';
import { View, Text, TouchableOpacity, ScrollView, TextInput, StyleSheet, Alert } from 'react-native';
import { MenuItem } from '../types';
import { sauceApi, supplementApi, drinkApi } from '../services/api';

interface SandwishCustomization {
  sauces: string[];
  salad: {
    tomato: boolean;
    onion: boolean;
    salade: boolean;
  };
  supplements: string[];
  bread: 'galette' | 'pain';
  isMenu: boolean;
  menuOptions?: {
    fries: string;
    drink: string;
  };
  specialRequest: string;
}

interface SandwishCustomizationModalProps {
  item: MenuItem;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (item: any) => void;
}

const SandwishCustomizationModal: React.FC<SandwishCustomizationModalProps> = ({
  item,
  isOpen,
  onClose,
  onAddToCart
}) => {
  const [customization, setCustomization] = useState<SandwishCustomization>({
    sauces: [],
    salad: {
      tomato: false,
      onion: false,
      salade: false
    },
    supplements: [],
    bread: 'pain',
    isMenu: false,
    specialRequest: ''
  });

  const [sauces, setSauces] = useState<any[]>([]);
  const [supplements, setSupplements] = useState<any[]>([]);
  const [drinks, setDrinks] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      fetchData();
    }
  }, [isOpen]);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [saucesRes, supplementsRes, drinksRes] = await Promise.all([
        sauceApi.getAll(),
        supplementApi.getAll(),
        drinkApi.getAll()
      ]);
      setSauces(Array.isArray(saucesRes) ? saucesRes : []);
      setSupplements(Array.isArray(supplementsRes) ? supplementsRes : []);
      setDrinks(Array.isArray(drinksRes) ? drinksRes : []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSauceToggle = (sauceName: string) => {
    setCustomization(prev => {
      const isSelected = prev.sauces.includes(sauceName);
      if (isSelected) {
        return { ...prev, sauces: prev.sauces.filter(s => s !== sauceName) };
      } else if (prev.sauces.length < 2) {
        return { ...prev, sauces: [...prev.sauces, sauceName] };
      }
      return prev;
    });
  };

  const handleSaladToggle = (type: 'tomato' | 'onion' | 'salade') => {
    setCustomization(prev => ({
      ...prev,
      salad: { ...prev.salad, [type]: !prev.salad[type] }
    }));
  };

  const handleSupplementToggle = (supplementName: string) => {
    setCustomization(prev => {
      const isSelected = prev.supplements.includes(supplementName);
      if (isSelected) {
        return { ...prev, supplements: prev.supplements.filter(s => s !== supplementName) };
      } else {
        return { ...prev, supplements: [...prev.supplements, supplementName] };
      }
    });
  };

  const handleBreadChange = (bread: 'galette' | 'pain') => {
    setCustomization(prev => ({ ...prev, bread }));
  };

  const handleMenuToggle = () => {
    setCustomization(prev => ({
      ...prev,
      isMenu: !prev.isMenu,
      menuOptions: !prev.isMenu ? { fries: '', drink: '' } : undefined
    }));
  };

  const handleMenuOptionChange = (type: 'fries' | 'drink', value: string) => {
    setCustomization(prev => ({
      ...prev,
      menuOptions: prev.menuOptions ? { ...prev.menuOptions, [type]: value } : { fries: '', drink: '' }
    }));
  };

  const calculatePrice = () => {
    // If menu is selected and menu price exists, use menu price
    if (customization.isMenu && item.menuPrice) {
      let menuPrice = item.menuPrice;
      
      // Add sauce costs to menu price
      customization.sauces.forEach(sauceName => {
        const sauce = sauces.find(s => s.name === sauceName);
        if (sauce && sauce.price) {
          menuPrice += sauce.price;
        }
      });
      
      // Add supplement costs to menu price
      customization.supplements.forEach(supplementName => {
        const supplement = supplements.find(s => s.name === supplementName);
        if (supplement && supplement.price) {
          menuPrice += supplement.price;
        }
      });
      
      return menuPrice;
    }
    
    // Otherwise use base price
    let basePrice = item.price;
    
    // Add sauce costs (if any)
    customization.sauces.forEach(sauceName => {
      const sauce = sauces.find(s => s.name === sauceName);
      if (sauce && sauce.price) {
        basePrice += sauce.price;
      }
    });

    // Add supplement costs (if any)
    customization.supplements.forEach(supplementName => {
      const supplement = supplements.find(s => s.name === supplementName);
      if (supplement && supplement.price) {
        basePrice += supplement.price;
      }
    });

    return basePrice;
  };

  const handleAddToCart = () => {
    const finalPrice = calculatePrice();
    
    // Create description based on customization
    let customDescription = item.description;
    if (customization.sauces.length > 0) {
      customDescription += ` (Sauces: ${customization.sauces.join(', ')})`;
    }
    if (customization.supplements.length > 0) {
      customDescription += ` (Supplements: ${customization.supplements.join(', ')})`;
    }
    if (customization.bread) {
      customDescription += ` (${customization.bread})`;
    }
    if (!customization.salad.tomato && !customization.salad.onion && !customization.salad.salade) {
      customDescription += ' (No salad)';
    } else {
      const saladItems = [];
      if (customization.salad.tomato) saladItems.push('tomato');
      if (customization.salad.onion) saladItems.push('onion');
      if (customization.salad.salade) saladItems.push('salade');
      if (saladItems.length > 0) {
        customDescription += ` (Salad: ${saladItems.join(', ')})`;
      }
    }
    
    const cartItem = {
      ...item,
      price: finalPrice,
      name: `${item.name} ${customization.isMenu ? '(Menu)' : '(Solo)'}`,
      description: customDescription,
      customizations: {
        ...customization,
        originalPrice: customization.isMenu && item.menuPrice ? item.menuPrice : item.price,
        calculatedPrice: finalPrice,
        specialRequest: customization.specialRequest
      }
    };

    console.log('Sandwish cart item being added:', cartItem);
    onAddToCart(cartItem);
    onClose();
  };

  const isMenuValid = () => {
    if (!customization.isMenu) return true;
    return customization.menuOptions?.fries && customization.menuOptions?.drink;
  };

  if (!isOpen) return null;

  if (loading) {
    return (
      <View style={styles.modalOverlay}>
        <View style={styles.loadingContainer}>
          <Text style={styles.loadingText}>Loading customization options...</Text>
        </View>
      </View>
    );
  }

  return (
    <View style={styles.modalOverlay}>
      <View style={styles.modalContainer}>
        <View style={styles.modalHeader}>
          <Text style={styles.modalTitle}>🥪 CUSTOMIZE SANDWISH</Text>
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

          {/* Price Display */}
          <View style={styles.priceDisplay}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Base Price:</Text>
              <Text style={styles.basePrice}>€{item.price.toFixed(2)}</Text>
            </View>
            {item.menuPrice && (
              <View style={styles.priceRow}>
                <Text style={styles.priceLabel}>Menu Price:</Text>
                <Text style={styles.menuPrice}>€{item.menuPrice.toFixed(2)}</Text>
              </View>
            )}
          </View>

          {/* Sauce Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Choose Sauces (Max 2) *</Text>
            <View style={styles.sauceGrid}>
              {sauces.map(sauce => (
                <TouchableOpacity
                  key={sauce._id}
                  onPress={() => handleSauceToggle(sauce.name)}
                  style={[
                    styles.sauceButton,
                    customization.sauces.includes(sauce.name) && styles.sauceButtonSelected
                  ]}
                  disabled={!customization.sauces.includes(sauce.name) && customization.sauces.length >= 2}
                >
                  <Text style={[
                    styles.sauceButtonText,
                    customization.sauces.includes(sauce.name) && styles.sauceButtonTextSelected
                  ]}>
                    {sauce.name}
                  </Text>
                  {sauce.price && (
                    <Text style={[
                      styles.saucePrice,
                      customization.sauces.includes(sauce.name) && styles.saucePriceSelected
                    ]}>
                      +€{sauce.price}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Salad Options */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Salad Options</Text>
            <View style={styles.saladGrid}>
              {['tomato', 'onion', 'salade'].map((type) => (
                <TouchableOpacity
                  key={type}
                  onPress={() => handleSaladToggle(type as 'tomato' | 'onion' | 'salade')}
                  style={[
                    styles.saladButton,
                    customization.salad[type as keyof typeof customization.salad] && styles.saladButtonSelected
                  ]}
                >
                  <Text style={[
                    styles.saladButtonText,
                    customization.salad[type as keyof typeof customization.salad] && styles.saladButtonTextSelected
                  ]}>
                    {type.charAt(0).toUpperCase() + type.slice(1)}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Supplement Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Add Supplements</Text>
            <View style={styles.supplementGrid}>
              {supplements.map(supplement => (
                <TouchableOpacity
                  key={supplement._id}
                  onPress={() => handleSupplementToggle(supplement.name)}
                  style={[
                    styles.supplementButton,
                    customization.supplements.includes(supplement.name) && styles.supplementButtonSelected
                  ]}
                >
                  <Text style={[
                    styles.supplementButtonText,
                    customization.supplements.includes(supplement.name) && styles.supplementButtonTextSelected
                  ]}>
                    {supplement.name}
                  </Text>
                  {supplement.price && (
                    <Text style={[
                      styles.supplementPrice,
                      customization.supplements.includes(supplement.name) && styles.supplementPriceSelected
                    ]}>
                      +€{supplement.price}
                    </Text>
                  )}
                </TouchableOpacity>
              ))}
            </View>
          </View>

          {/* Bread Selection */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Bread Choice</Text>
            <View style={styles.breadGrid}>
              <TouchableOpacity
                onPress={() => handleBreadChange('pain')}
                style={[
                  styles.breadButton,
                  customization.bread === 'pain' && styles.breadButtonSelected
                ]}
              >
                <Text style={[
                  styles.breadButtonText,
                  customization.bread === 'pain' && styles.breadButtonTextSelected
                ]}>
                  Pain
                </Text>
              </TouchableOpacity>
              <TouchableOpacity
                onPress={() => handleBreadChange('galette')}
                style={[
                  styles.breadButton,
                  customization.bread === 'galette' && styles.breadButtonSelected
                ]}
              >
                <Text style={[
                  styles.breadButtonText,
                  customization.bread === 'galette' && styles.breadButtonTextSelected
                ]}>
                  Galette
                </Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Menu Option */}
          <View style={styles.section}>
            <TouchableOpacity
              onPress={handleMenuToggle}
              style={[
                styles.menuToggle,
                customization.isMenu && styles.menuToggleSelected
              ]}
            >
              <Text style={[
                styles.menuToggleText,
                customization.isMenu && styles.menuToggleTextSelected
              ]}>
                🍽️ Make it a Menu (includes fries and drink)
              </Text>
            </TouchableOpacity>

            {customization.isMenu && (
              <View style={styles.menuOptions}>
                <View style={styles.menuOption}>
                  <Text style={styles.menuOptionLabel}>Fries *</Text>
                  <View style={styles.menuSelectWrapper}>
                    <Text style={[
                      styles.menuSelectText,
                      !customization.menuOptions?.fries && styles.placeholderText
                    ]}>
                      {customization.menuOptions?.fries || 'Select Fries'}
                    </Text>
                    <Text style={styles.selectArrow}>▼</Text>
                  </View>
                  <View style={styles.menuOptionButtons}>
                    {['Normal Fries', 'Ziggy Fries'].map((option) => (
                      <TouchableOpacity
                        key={option}
                        onPress={() => handleMenuOptionChange('fries', option)}
                        style={[
                          styles.menuOptionButton,
                          customization.menuOptions?.fries === option && styles.menuOptionButtonSelected
                        ]}
                      >
                        <Text style={[
                          styles.menuOptionButtonText,
                          customization.menuOptions?.fries === option && styles.menuOptionButtonTextSelected
                        ]}>
                          {option}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <View style={styles.menuOption}>
                  <Text style={styles.menuOptionLabel}>Drink *</Text>
                  <View style={styles.menuSelectWrapper}>
                    <Text style={[
                      styles.menuSelectText,
                      !customization.menuOptions?.drink && styles.placeholderText
                    ]}>
                      {customization.menuOptions?.drink || 'Select Drink'}
                    </Text>
                    <Text style={styles.selectArrow}>▼</Text>
                  </View>
                  <View style={styles.drinkGrid}>
                    {drinks.map(drink => (
                      <TouchableOpacity
                        key={drink._id}
                        onPress={() => handleMenuOptionChange('drink', drink.name)}
                        style={[
                          styles.drinkButton,
                          customization.menuOptions?.drink === drink.name && styles.drinkButtonSelected
                        ]}
                      >
                        <Text style={[
                          styles.drinkButtonText,
                          customization.menuOptions?.drink === drink.name && styles.drinkButtonTextSelected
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
              !isMenuValid() && styles.addToCartButtonDisabled
            ]}
            disabled={!isMenuValid()}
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
    marginBottom: 8,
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
  menuPrice: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#666666',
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
    alignItems: 'center',
    justifyContent: 'center',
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
  saucePrice: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
    marginTop: 2,
  },
  saucePriceSelected: {
    color: '#cccccc',
  },
  saladGrid: {
    flexDirection: 'row',
    gap: 16,
  },
  saladButton: {
    flex: 1,
    paddingVertical: 16,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  saladButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  saladButtonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 0.5,
  },
  saladButtonTextSelected: {
    color: '#ffffff',
  },
  supplementGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 12,
  },
  supplementButton: {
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
  supplementButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  supplementButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  supplementButtonTextSelected: {
    color: '#ffffff',
  },
  supplementPrice: {
    fontSize: 12,
    color: '#666666',
    fontWeight: '500',
    marginTop: 2,
  },
  supplementPriceSelected: {
    color: '#cccccc',
  },
  breadGrid: {
    flexDirection: 'row',
    gap: 20,
  },
  breadButton: {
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
  breadButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#f0f0f0',
    shadowOpacity: 0.3,
    shadowRadius: 12,
    elevation: 10,
  },
  breadButtonText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 0.8,
  },
  breadButtonTextSelected: {
    color: '#000000',
  },
  menuToggle: {
    padding: 20,
    borderRadius: 16,
    borderWidth: 3,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
    alignItems: 'center',
    shadowColor: '#000000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  menuToggleSelected: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  menuToggleText: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 0.5,
  },
  menuToggleTextSelected: {
    color: '#ffffff',
  },
  menuOptions: {
    marginTop: 16,
    padding: 20,
    backgroundColor: '#f8f8f8',
    borderRadius: 16,
    borderWidth: 2,
    borderColor: '#e5e5e5',
  },
  menuOption: {
    marginBottom: 20,
  },
  menuOptionLabel: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 12,
  },
  menuSelectWrapper: {
    borderWidth: 2,
    borderColor: '#e5e5e5',
    borderRadius: 12,
    backgroundColor: '#ffffff',
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 16,
    marginBottom: 12,
  },
  menuSelectText: {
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
  menuOptionButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  menuOptionButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
    alignItems: 'center',
  },
  menuOptionButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  menuOptionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  menuOptionButtonTextSelected: {
    color: '#ffffff',
  },
  drinkGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  drinkButton: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 25,
    borderWidth: 2,
    borderColor: '#e5e5e5',
    backgroundColor: '#ffffff',
  },
  drinkButtonSelected: {
    borderColor: '#000000',
    backgroundColor: '#000000',
  },
  drinkButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#000000',
  },
  drinkButtonTextSelected: {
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

export default SandwishCustomizationModal;
