import { StyleSheet, Dimensions } from 'react-native';

const { width: screenWidth, height: screenHeight } = Dimensions.get('window');

export const isTablet = screenWidth >= 768 || screenHeight >= 768;
export const isLandscape = screenWidth > screenHeight;

// Responsive dimensions
export const responsiveDimensions = {
  // Container dimensions
  containerPadding: isTablet ? 24 : 16,
  cardMargin: isTablet ? 16 : 12,
  cardPadding: isTablet ? 20 : 16,
  
  // Font sizes
  titleFontSize: isTablet ? 32 : 24,
  subtitleFontSize: isTablet ? 24 : 18,
  bodyFontSize: isTablet ? 18 : 16,
  smallFontSize: isTablet ? 16 : 14,
  
  // Button dimensions
  buttonHeight: isTablet ? 56 : 48,
  buttonPadding: isTablet ? 20 : 16,
  
  // Input dimensions
  inputHeight: isTablet ? 56 : 48,
  inputPadding: isTablet ? 20 : 16,
  
  // Grid dimensions
  gridColumns: isTablet ? (isLandscape ? 3 : 2) : 1,
  itemWidth: isTablet ? (isLandscape ? '30%' : '45%') : '100%',
  
  // Spacing
  smallSpacing: isTablet ? 12 : 8,
  mediumSpacing: isTablet ? 20 : 16,
  largeSpacing: isTablet ? 32 : 24,
};

// Responsive styles creator
export const createResponsiveStyles = (styles: any) => {
  return StyleSheet.create({
    ...styles,
    // Override specific styles for tablet
    ...(isTablet && {
      container: {
        ...styles.container,
        paddingHorizontal: responsiveDimensions.containerPadding,
      },
      title: {
        ...styles.title,
        fontSize: responsiveDimensions.titleFontSize,
      },
      subtitle: {
        ...styles.subtitle,
        fontSize: responsiveDimensions.subtitleFontSize,
      },
      button: {
        ...styles.button,
        height: responsiveDimensions.buttonHeight,
        paddingHorizontal: responsiveDimensions.buttonPadding,
      },
      input: {
        ...styles.input,
        height: responsiveDimensions.inputHeight,
        paddingHorizontal: responsiveDimensions.inputPadding,
      },
    }),
  });
};

// Grid layout helper
export const getGridStyle = (columns: number = responsiveDimensions.gridColumns) => {
  return {
    flexDirection: 'row' as const,
    flexWrap: 'wrap' as const,
    justifyContent: 'space-between' as const,
    alignItems: 'flex-start' as const,
  };
};

// Item width calculator
export const getItemWidth = (columns: number = responsiveDimensions.gridColumns) => {
  const totalPadding = responsiveDimensions.containerPadding * 2;
  const totalMargin = responsiveDimensions.cardMargin * (columns - 1);
  const availableWidth = screenWidth - totalPadding - totalMargin;
  return availableWidth / columns;
};
