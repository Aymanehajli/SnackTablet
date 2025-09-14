import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import { RootStackParamList } from '../types';
import { usePrinter } from '../context/PrinterContext';
import { useDatabase } from '../context/DatabaseContext';
import { useTabletLayout } from '../hooks/useOrientation';
import { createResponsiveStyles, getGridStyle, getItemWidth } from '../utils/responsiveStyles';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

const HomeScreen: React.FC = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { state: printerState } = usePrinter();
  const { state: dbState } = useDatabase();
  const { isTablet, isTabletLandscape, width } = useTabletLayout();

  console.log('HomeScreen - dbState:', dbState);

  const handleCategoryPress = (categoryName: string) => {
    navigation.navigate('Menu', { category: categoryName });
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContent}>
        <View style={styles.header}>
          <Text style={styles.title}>LES QUATRE SAISONS</Text>
          <Text style={styles.subtitle}>Système de Commande Personnel</Text>
          <View style={styles.printerStatus}>
            <View style={[
              styles.statusIndicator,
              printerState.isConnected ? styles.connected : styles.disconnected
            ]} />
            <Text style={styles.statusText}>
              Imprimante: {printerState.isConnected ? 'Connectée' : 'Déconnectée'}
            </Text>
          </View>
        </View>

        <View style={[styles.quickActions, isTabletLandscape && styles.quickActionsLandscape]}>
          <TouchableOpacity
            style={[styles.quickActionButton, isTablet && styles.quickActionButtonTablet]}
            onPress={() => navigation.navigate('Menu')}
          >
            <Text style={[styles.quickActionIcon, isTablet && styles.quickActionIconTablet]}>📋</Text>
            <Text style={[styles.quickActionText, isTablet && styles.quickActionTextTablet]}>NOUVELLE COMMANDE</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.quickActionButton, isTablet && styles.quickActionButtonTablet]}
            onPress={() => navigation.navigate('Cart')}
          >
            <Text style={[styles.quickActionIcon, isTablet && styles.quickActionIconTablet]}>🛒</Text>
            <Text style={[styles.quickActionText, isTablet && styles.quickActionTextTablet]}>COMMANDE ACTUELLE</Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.quickActionButton, isTablet && styles.quickActionButtonTablet]}
            onPress={() => navigation.navigate('Orders')}
          >
            <Text style={[styles.quickActionIcon, isTablet && styles.quickActionIconTablet]}>📊</Text>
            <Text style={[styles.quickActionText, isTablet && styles.quickActionTextTablet]}>TOUTES LES COMMANDES</Text>
          </TouchableOpacity>
        </View>

        <View style={styles.categoriesContainer}>
          <Text style={styles.sectionTitle}>CATÉGORIES DU MENU</Text>
          <Text style={styles.debugText}>
            Catégories chargées: {dbState.categories.length} | Chargement: {dbState.isLoading ? 'Oui' : 'Non'} | Erreur: {dbState.error || 'Aucune'}
          </Text>
          <View style={[styles.categoriesGrid, isTabletLandscape && styles.categoriesGridLandscape]}>
            {dbState.categories.length > 0 ? (
              dbState.categories.map((category) => {
                const cardWidth = isTablet ? getItemWidth(isTabletLandscape ? 3 : 2) : getItemWidth(1);
                return (
                  <TouchableOpacity
                    key={category.id}
                    style={[
                      styles.categoryCard,
                      isTablet && styles.categoryCardTablet,
                      { width: cardWidth }
                    ]}
                    onPress={() => handleCategoryPress(category.name)}
                  >
                    <Text style={[styles.categoryIcon, isTablet && styles.categoryIconTablet]}>
                      {category.icon || '🍽️'}
                    </Text>
                    <Text style={[styles.categoryName, isTablet && styles.categoryNameTablet]}>
                      {category.name.toUpperCase()}
                    </Text>
                  </TouchableOpacity>
                );
              })
            ) : (
              <Text style={styles.noCategoriesText}>No categories loaded yet...</Text>
            )}
          </View>
        </View>

        <View style={styles.instructions}>
          <Text style={styles.instructionsTitle}>STAFF INSTRUCTIONS</Text>
          <Text style={styles.instructionText}>1. Select category or tap "NEW ORDER"</Text>
          <Text style={styles.instructionText}>2. Add items to order</Text>
          <Text style={styles.instructionText}>3. Review and create ticket</Text>
          <Text style={styles.instructionText}>4. Print ticket for kitchen</Text>
        </View>

        <TouchableOpacity
          style={styles.printerButton}
          onPress={() => navigation.navigate('PrinterSettings')}
        >
          <Text style={styles.printerButtonText}>PRINTER SETTINGS</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#ffffff',
  },
  scrollContent: {
    padding: 20,
  },
  header: {
    alignItems: 'center',
    marginBottom: 30,
    backgroundColor: '#ffffff',
    padding: 20,
    borderWidth: 3,
    borderColor: '#000000',
    borderRadius: 8,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 8,
    letterSpacing: 2,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#000000',
    textAlign: 'center',
    fontWeight: '500',
    marginBottom: 15,
  },
  printerStatus: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#f0f0f0',
    paddingHorizontal: 15,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#000000',
  },
  statusIndicator: {
    width: 12,
    height: 12,
    borderRadius: 6,
    marginRight: 8,
  },
  connected: {
    backgroundColor: '#000000',
  },
  disconnected: {
    backgroundColor: '#666666',
  },
  statusText: {
    fontSize: 12,
    color: '#000000',
    fontWeight: '500',
  },
  quickActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
    gap: 15,
  },
  quickActionButton: {
    flex: 1,
    backgroundColor: '#000000',
    padding: 20,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
  },
  quickActionIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  quickActionText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  categoriesContainer: {
    marginBottom: 30,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
    textAlign: 'center',
    letterSpacing: 1,
  },
  categoriesGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
  },
  categoryCard: {
    width: '48%',
    aspectRatio: 1.2,
    borderRadius: 8,
    padding: 15,
    marginBottom: 15,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
    backgroundColor: '#ffffff',
  },
  categoryIcon: {
    fontSize: 32,
    marginBottom: 8,
  },
  categoryName: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#000000',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  instructions: {
    backgroundColor: '#ffffff',
    padding: 20,
    borderRadius: 8,
    borderWidth: 2,
    borderColor: '#000000',
    marginBottom: 20,
  },
  instructionsTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#000000',
    marginBottom: 15,
    textAlign: 'center',
    letterSpacing: 1,
  },
  instructionText: {
    fontSize: 14,
    color: '#000000',
    marginBottom: 8,
    lineHeight: 20,
    fontWeight: '500',
  },
  printerButton: {
    backgroundColor: '#000000',
    paddingVertical: 15,
    borderRadius: 8,
    alignItems: 'center',
    borderWidth: 2,
    borderColor: '#000000',
  },
  printerButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
    letterSpacing: 1,
  },
  debugText: {
    fontSize: 12,
    color: '#666666',
    textAlign: 'center',
    marginBottom: 10,
    fontStyle: 'italic',
  },
  noCategoriesText: {
    fontSize: 14,
    color: '#999999',
    textAlign: 'center',
    fontStyle: 'italic',
    padding: 20,
  },
  // Tablet-specific styles
  quickActionsLandscape: {
    justifyContent: 'center',
    gap: 30,
  },
  quickActionButtonTablet: {
    padding: 30,
    minHeight: 120,
  },
  quickActionIconTablet: {
    fontSize: 48,
    marginBottom: 12,
  },
  quickActionTextTablet: {
    fontSize: 18,
    letterSpacing: 2,
  },
  categoriesGridLandscape: {
    justifyContent: 'center',
  },
  categoryCardTablet: {
    aspectRatio: 1.1,
    padding: 20,
    marginBottom: 20,
  },
  categoryIconTablet: {
    fontSize: 48,
    marginBottom: 12,
  },
  categoryNameTablet: {
    fontSize: 16,
    letterSpacing: 1,
  },
});

export default HomeScreen;
