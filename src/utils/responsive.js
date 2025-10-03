import { Dimensions } from 'react-native';

const { width, height } = Dimensions.get('window');

// Guideline sizes are based on standard ~5" screen mobile device
const guidelineBaseWidth = 350;
const guidelineBaseHeight = 680;

export const scale = (size) => (width / guidelineBaseWidth) * size;
export const verticalScale = (size) => (height / guidelineBaseHeight) * size;
export const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

// Screen dimensions
export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;

// Check if device is small (phone)
export const isSmallDevice = width < 375;
export const isMediumDevice = width >= 375 && width < 768;
export const isLargeDevice = width >= 768;

// Responsive padding
export const responsivePadding = () => {
  if (isSmallDevice) return 12;
  if (isMediumDevice) return 16;
  return 20;
};

// Responsive font sizes
export const responsiveFontSize = (size) => {
  if (isSmallDevice) return size * 0.9;
  if (isMediumDevice) return size;
  return size * 1.1;
};

// Responsive spacing
export const responsiveSpacing = (size) => {
  if (isSmallDevice) return size * 0.8;
  if (isMediumDevice) return size;
  return size * 1.2;
};
