import { useState, useEffect } from 'react';
import { Dimensions } from 'react-native';
import * as ScreenOrientation from 'expo-screen-orientation';

export interface OrientationInfo {
  isLandscape: boolean;
  isPortrait: boolean;
  width: number;
  height: number;
  orientation: 'portrait' | 'landscape';
}

export const useOrientation = (): OrientationInfo => {
  const [orientation, setOrientation] = useState<OrientationInfo>(() => {
    const { width, height } = Dimensions.get('window');
    const isLandscape = width > height;
    return {
      isLandscape,
      isPortrait: !isLandscape,
      width,
      height,
      orientation: isLandscape ? 'landscape' : 'portrait',
    };
  });

  useEffect(() => {
    const updateOrientation = () => {
      const { width, height } = Dimensions.get('window');
      const isLandscape = width > height;
      setOrientation({
        isLandscape,
        isPortrait: !isLandscape,
        width,
        height,
        orientation: isLandscape ? 'landscape' : 'portrait',
      });
    };

    // Listen to dimension changes
    const subscription = Dimensions.addEventListener('change', updateOrientation);

    // Set initial orientation
    updateOrientation();

    return () => {
      subscription?.remove();
    };
  }, []);

  return orientation;
};

export const useTabletLayout = () => {
  const orientation = useOrientation();
  const isTablet = orientation.width >= 768 || orientation.height >= 768;
  
  return {
    ...orientation,
    isTablet,
    isTabletLandscape: isTablet && orientation.isLandscape,
    isTabletPortrait: isTablet && orientation.isPortrait,
  };
};
