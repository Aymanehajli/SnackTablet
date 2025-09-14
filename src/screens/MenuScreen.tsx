import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  TextInput,
} from 'react-native';
import { useNavigation, useRoute } from '@react-navigation/native';
import { StackNavigationProp, StackScreenProps } from '@react-navigation/stack';
import { RootStackParamList, MenuItem } from '../types';
import { useCart } from '../context/CartContext';
import { useDatabase } from '../context/DatabaseContext';
import { useTabletLayout } from '../hooks/useOrientation';
import { getItemWidth } from '../utils/responsiveStyles';
import NaanCustomizationModal from '../components/NaanCustomizationModal';
import KidCustomizationModal from '../components/KidCustomizationModal';
import TexMexCustomizationModal from '../components/TexMexCustomizationModal';
import DrinkCustomizationModal from '../components/DrinkCustomizationModal';
import TacoCustomizationModal from '../components/TacoCustomizationModal';
import FritesCustomizationModal from '../components/FritesCustomizationModal';
import SandwishCustomizationModal from '../components/SandwishCustomizationModal';
import SmashCustomizationModal from '../components/SmashCustomizationModal';
import BurgerCustomizationModal from '../components/BurgerCustomizationModal';
import GratinCustomizationModal from '../components/GratinCustomizationModal';

type MenuScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Menu'>;
type MenuScreenRouteProp = StackScreenProps<RootStackParamList, 'Menu'>;

const MenuScreen: React.FC = () => {
  const navigation = useNavigation<MenuScreenNavigationProp>();
  const route = useRoute<MenuScreenRouteProp['route']>();
  const { addItem, addCustomizedItem } = useCart();
  const { state: dbState } = useDatabase();
  const { isTablet, isTabletLandscape } = useTabletLayout();
  const [selectedCategory, setSelectedCategory] = useState<string>(route.params?.category || 'All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [showNaanModal, setShowNaanModal] = useState(false);
  const [selectedNaanItem, setSelectedNaanItem] = useState<MenuItem | null>(null);
  const [showKidModal, setShowKidModal] = useState(false);
  const [selectedKidItem, setSelectedKidItem] = useState<MenuItem | null>(null);
  const [showTexMexModal, setShowTexMexModal] = useState(false);
  const [selectedTexMexItem, setSelectedTexMexItem] = useState<MenuItem | null>(null);
  const [showDrinkModal, setShowDrinkModal] = useState(false);
  const [selectedDrinkItem, setSelectedDrinkItem] = useState<MenuItem | null>(null);
  const [showTacoModal, setShowTacoModal] = useState(false);
  const [selectedTacoItem, setSelectedTacoItem] = useState<MenuItem | null>(null);
  const [showFritesModal, setShowFritesModal] = useState(false);
  const [selectedFritesItem, setSelectedFritesItem] = useState<MenuItem | null>(null);
  const [showSandwishModal, setShowSandwishModal] = useState(false);
  const [selectedSandwishItem, setSelectedSandwishItem] = useState<MenuItem | null>(null);
  const [showSmashModal, setShowSmashModal] = useState(false);
  const [selectedSmashItem, setSelectedSmashItem] = useState<MenuItem | null>(null);
  const [showBurgerModal, setShowBurgerModal] = useState(false);
  const [selectedBurgerItem, setSelectedBurgerItem] = useState<MenuItem | null>(null);
  const [showGratinModal, setShowGratinModal] = useState(false);
  const [selectedGratinItem, setSelectedGratinItem] = useState<MenuItem | null>(null);

  const filteredItems = dbState.menuItems.filter(item => {
    const matchesCategory = selectedCategory === 'All' || item.category === selectedCategory;
    const matchesSearch = item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });


  const handleAddToCart = (item: MenuItem) => {
    if (item.category === 'Naan') {
      setSelectedNaanItem(item);
      setShowNaanModal(true);
    } else if (item.category === 'Kid') {
      setSelectedKidItem(item);
      setShowKidModal(true);
    } else if (item.category === 'Tex-Mex') {
      setSelectedTexMexItem(item);
      setShowTexMexModal(true);
    } else if (item.category === 'Drinks' || item.category === 'Drinks XL') {
      setSelectedDrinkItem(item);
      setShowDrinkModal(true);
    } else if (item.category === 'Tacos') {
      setSelectedTacoItem(item);
      setShowTacoModal(true);
    } else if (item.category === 'Frites') {
      setSelectedFritesItem(item);
      setShowFritesModal(true);
    } else if (item.category === 'Sandwishes') {
      setSelectedSandwishItem(item);
      setShowSandwishModal(true);
    } else if (item.category === 'Smashes') {
      setSelectedSmashItem(item);
      setShowSmashModal(true);
    } else if (item.category === 'Burgers') {
      setSelectedBurgerItem(item);
      setShowBurgerModal(true);
    } else if (item.category === 'Gratin') {
      setSelectedGratinItem(item);
      setShowGratinModal(true);
    } else {
      addItem(item);
    }
  };

  const handleNaanAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowNaanModal(false);
    setSelectedNaanItem(null);
  };

  const handleKidAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowKidModal(false);
    setSelectedKidItem(null);
  };

  const handleTexMexAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowTexMexModal(false);
    setSelectedTexMexItem(null);
  };

  const handleDrinkAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowDrinkModal(false);
    setSelectedDrinkItem(null);
  };

  const handleTacoAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowTacoModal(false);
    setSelectedTacoItem(null);
  };

  const handleFritesAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowFritesModal(false);
    setSelectedFritesItem(null);
  };

  const handleSandwishAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowSandwishModal(false);
    setSelectedSandwishItem(null);
  };

  const handleSmashAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowSmashModal(false);
    setSelectedSmashItem(null);
  };

  const handleBurgerAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowBurgerModal(false);
    setSelectedBurgerItem(null);
  };

  const handleGratinAddToCart = (customizedItem: any) => {
    addCustomizedItem(customizedItem, customizedItem.customizations);
    setShowGratinModal(false);
    setSelectedGratinItem(null);
  };

  const renderMenuItem = ({ item }: { item: MenuItem }) => {
    const itemWidth = isTablet ? getItemWidth(isTabletLandscape ? 2 : 1) : '100%';
    
    return (
      <View style={[
        styles.menuItem,
        isTablet && styles.menuItemTablet,
        { width: itemWidth }
      ]}>
        <View style={styles.itemInfo}>
          <Text style={[styles.itemName, isTablet && styles.itemNameTablet]}>{item.name}</Text>
          <Text style={[styles.itemDescription, isTablet && styles.itemDescriptionTablet]}>{item.description}</Text>
          <View style={styles.itemMeta}>
            <Text style={[styles.itemPrice, isTablet && styles.itemPriceTablet]}>€{item.price.toFixed(2)}</Text>
            <View style={styles.dietaryInfo}>
              {item.isVegetarian && <Text style={[styles.dietaryTag, isTablet && styles.dietaryTagTablet]}>V</Text>}
              {item.isVegan && <Text style={[styles.dietaryTag, isTablet && styles.dietaryTagTablet]}>VG</Text>}
              {item.isGlutenFree && <Text style={[styles.dietaryTag, isTablet && styles.dietaryTagTablet]}>GF</Text>}
            </View>
          </View>
        </View>
        <TouchableOpacity
          style={[styles.addButton, isTablet && styles.addButtonTablet]}
          onPress={() => handleAddToCart(item)}
        >
          <Text style={[styles.addButtonText, isTablet && styles.addButtonTextTablet]}>
            {(item.category === 'Naan' || item.category === 'Kid' || item.category === 'Tex-Mex' || item.category === 'Drinks' || item.category === 'Drinks XL' || item.category === 'Tacos' || item.category === 'Frites' || item.category === 'Sandwishes' || item.category === 'Smashes' || item.category === 'Burgers' || item.category === 'Gratin') ? 'CUSTOMIZE' : 'ADD'}
          </Text>
        </TouchableOpacity>
      </View>
    );
  };

  const renderCategoryFilter = ({ item }: { item: any }) => (
    <TouchableOpacity
      style={[
        styles.categoryFilter,
        selectedCategory === item.name && styles.selectedCategoryFilter,
      ]}
      onPress={() => setSelectedCategory(item.name)}
    >
      <Text style={[
        styles.categoryFilterText,
        selectedCategory === item.name && styles.selectedCategoryFilterText,
      ]}>
        {item.icon || '🍽️'} {item.name}
      </Text>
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
        <Text style={styles.title}>Menu</Text>
        <TouchableOpacity
          style={styles.cartButton}
          onPress={() => navigation.navigate('Cart')}
        >
          <Text style={styles.cartButtonText}>Panier</Text>
        </TouchableOpacity>
      </View>

      <View style={styles.searchContainer}>
        <TextInput
          style={styles.searchInput}
          placeholder="Search items..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      <View style={styles.categoriesContainer}>
        <TouchableOpacity
          style={[
            styles.categoryFilter,
            selectedCategory === 'All' && styles.selectedCategoryFilter,
          ]}
          onPress={() => setSelectedCategory('All')}
        >
          <Text style={[
            styles.categoryFilterText,
            selectedCategory === 'All' && styles.selectedCategoryFilterText,
          ]}>
            🍽️ All
          </Text>
        </TouchableOpacity>
        <FlatList
          data={dbState.categories}
          renderItem={renderCategoryFilter}
          keyExtractor={(item) => item.id}
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.categoriesList}
        />
      </View>

      <FlatList
        data={filteredItems}
        renderItem={renderMenuItem}
        keyExtractor={(item) => item.id}
        contentContainerStyle={styles.menuList}
        showsVerticalScrollIndicator={false}
        numColumns={isTablet ? (isTabletLandscape ? 2 : 1) : 1}
        key={isTablet ? `${isTabletLandscape ? 'landscape' : 'portrait'}` : 'phone'}
      />

      {/* Naan Customization Modal */}
      {selectedNaanItem && (
        <NaanCustomizationModal
          item={selectedNaanItem}
          isOpen={showNaanModal}
          onClose={() => {
            setShowNaanModal(false);
            setSelectedNaanItem(null);
          }}
          onAddToCart={handleNaanAddToCart}
        />
      )}

      {/* Kid Customization Modal */}
      {selectedKidItem && (
        <KidCustomizationModal
          item={selectedKidItem}
          isOpen={showKidModal}
          onClose={() => {
            setShowKidModal(false);
            setSelectedKidItem(null);
          }}
          onAddToCart={handleKidAddToCart}
        />
      )}

      {/* Tex-Mex Customization Modal */}
      {selectedTexMexItem && (
        <TexMexCustomizationModal
          item={selectedTexMexItem}
          isOpen={showTexMexModal}
          onClose={() => {
            setShowTexMexModal(false);
            setSelectedTexMexItem(null);
          }}
          onAddToCart={handleTexMexAddToCart}
        />
      )}

      {/* Drink Customization Modal */}
      {selectedDrinkItem && (
        <DrinkCustomizationModal
          item={selectedDrinkItem}
          isOpen={showDrinkModal}
          onClose={() => {
            setShowDrinkModal(false);
            setSelectedDrinkItem(null);
          }}
          onAddToCart={handleDrinkAddToCart}
        />
      )}

      {/* Taco Customization Modal */}
      {selectedTacoItem && (
        <TacoCustomizationModal
          item={selectedTacoItem}
          isOpen={showTacoModal}
          onClose={() => {
            setShowTacoModal(false);
            setSelectedTacoItem(null);
          }}
          onAddToCart={handleTacoAddToCart}
        />
      )}

      {/* Frites Customization Modal */}
      {selectedFritesItem && (
        <FritesCustomizationModal
          item={selectedFritesItem}
          isOpen={showFritesModal}
          onClose={() => {
            setShowFritesModal(false);
            setSelectedFritesItem(null);
          }}
          onAddToCart={handleFritesAddToCart}
        />
      )}

      {/* Sandwish Customization Modal */}
      {selectedSandwishItem && (
        <SandwishCustomizationModal
          item={selectedSandwishItem}
          isOpen={showSandwishModal}
          onClose={() => {
            setShowSandwishModal(false);
            setSelectedSandwishItem(null);
          }}
          onAddToCart={handleSandwishAddToCart}
        />
      )}

      {/* Smash Customization Modal */}
      {selectedSmashItem && (
        <SmashCustomizationModal
          item={selectedSmashItem}
          isOpen={showSmashModal}
          onClose={() => {
            setShowSmashModal(false);
            setSelectedSmashItem(null);
          }}
          onAddToCart={handleSmashAddToCart}
        />
      )}

      {/* Burger Customization Modal */}
      {selectedBurgerItem && (
        <BurgerCustomizationModal
          item={selectedBurgerItem}
          isOpen={showBurgerModal}
          onClose={() => {
            setShowBurgerModal(false);
            setSelectedBurgerItem(null);
          }}
          onAddToCart={handleBurgerAddToCart}
        />
      )}

      {/* Gratin Customization Modal */}
      {selectedGratinItem && (
        <GratinCustomizationModal
          item={selectedGratinItem}
          isOpen={showGratinModal}
          onClose={() => {
            setShowGratinModal(false);
            setSelectedGratinItem(null);
          }}
          onAddToCart={handleGratinAddToCart}
        />
      )}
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
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  backButton: {
    paddingVertical: 5,
  },
  backButtonText: {
    fontSize: 16,
    color: '#000000',
    fontWeight: 'bold',
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#000000',
    letterSpacing: 1,
  },
  cartButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 6,
    borderWidth: 2,
    borderColor: '#000000',
  },
  cartButtonText: {
    color: '#ffffff',
    fontWeight: 'bold',
    fontSize: 14,
  },
  searchContainer: {
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: '#ffffff',
    borderBottomWidth: 1,
    borderBottomColor: '#000000',
  },
  searchInput: {
    borderWidth: 2,
    borderColor: '#000000',
    borderRadius: 8,
    paddingHorizontal: 15,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#ffffff',
    color: '#000000',
  },
  categoriesContainer: {
    backgroundColor: '#ffffff',
    paddingVertical: 15,
    borderBottomWidth: 2,
    borderBottomColor: '#000000',
  },
  categoriesList: {
    paddingHorizontal: 20,
  },
  categoryFilter: {
    paddingHorizontal: 15,
    paddingVertical: 10,
    marginRight: 10,
    borderRadius: 8,
    backgroundColor: '#ffffff',
    borderWidth: 2,
    borderColor: '#000000',
  },
  selectedCategoryFilter: {
    backgroundColor: '#000000',
    borderColor: '#000000',
  },
  categoryFilterText: {
    fontSize: 14,
    color: '#000000',
    fontWeight: 'bold',
  },
  selectedCategoryFilterText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  menuList: {
    padding: 20,
  },
  menuItem: {
    backgroundColor: '#ffffff',
    borderRadius: 8,
    padding: 20,
    marginBottom: 15,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
    elevation: 0,
    shadowColor: '#000000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 1,
    shadowRadius: 0,
  },
  itemInfo: {
    flex: 1,
  },
  itemName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 4,
    letterSpacing: 0.5,
  },
  itemDescription: {
    fontSize: 14,
    color: '#000000',
    marginBottom: 8,
    lineHeight: 20,
    fontWeight: '500',
  },
  itemMeta: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
  },
  dietaryInfo: {
    flexDirection: 'row',
    gap: 4,
  },
  dietaryTag: {
    fontSize: 10,
    fontWeight: 'bold',
    color: '#000000',
    backgroundColor: '#ffffff',
    paddingHorizontal: 4,
    paddingVertical: 2,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: '#000000',
  },
  addButton: {
    backgroundColor: '#000000',
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderRadius: 8,
    marginLeft: 15,
    borderWidth: 2,
    borderColor: '#000000',
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  // Tablet-specific styles
  menuItemTablet: {
    marginBottom: 20,
    padding: 20,
  },
  itemNameTablet: {
    fontSize: 20,
    marginBottom: 8,
  },
  itemDescriptionTablet: {
    fontSize: 16,
    marginBottom: 12,
    lineHeight: 22,
  },
  itemPriceTablet: {
    fontSize: 18,
  },
  dietaryTagTablet: {
    fontSize: 14,
    paddingHorizontal: 8,
    paddingVertical: 4,
  },
  addButtonTablet: {
    paddingHorizontal: 24,
    paddingVertical: 16,
    marginTop: 12,
  },
  addButtonTextTablet: {
    fontSize: 16,
    letterSpacing: 1.5,
  },
});

export default MenuScreen;
