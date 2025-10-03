import { Dimensions } from 'react-native';

// Get current device dimensions
const { width, height } = Dimensions.get('window');

// Guideline sizes are based on a standard modern phone (~375px width, ~667px height).
// Using these as the reference point for the scaling calculations.
const guidelineBaseWidth = 375;
const guidelineBaseHeight = 667;

/**
 * Scales a size based on the device width relative to the guidelineBaseWidth.
 * Use for horizontal dimensions (width, horizontal padding/margin).
 * @param {number} size - The size in pixels from the design prototype.
 * @returns {number} The scaled size.
 */
export const scale = (size) => (width / guidelineBaseWidth) * size;

/**
 * Scales a size based on the device height relative to the guidelineBaseHeight.
 * Use for vertical dimensions (height, vertical padding/margin).
 * @param {number} size - The size in pixels from the design prototype.
 * @returns {number} The scaled size.
 */
export const verticalScale = (size) => (height / guidelineBaseHeight) * size;

/**
 * Moderately scales a size. This is the preferred method for most
 * paddings, margins, and font sizes as it combines scaling with a factor
 * to prevent elements from becoming too large or too small.
 * @param {number} size - The size in pixels from the design prototype.
 * @param {number} factor - The factor for moderation (default 0.5).
 * @returns {number} The moderately scaled size.
 */
export const moderateScale = (size, factor = 0.5) => size + (scale(size) - size) * factor;

// Screen dimensions exports
export const SCREEN_WIDTH = width;
export const SCREEN_HEIGHT = height;

// --- Device Categorization (Simplified) ---

// Covers small phones like iPhone SE (1st gen)
export const isSmallDevice = width < 375;
// Covers tablets and larger screens (e.g., iPads, large Android tablets)
export const isTablet = width >= 600;
// Default to 'Medium' (most modern phones, including iPhone 12 Pro) if not small or tablet
export const isMediumDevice = width >= 375 && width < 600;

// --- Responsive Helper Functions (Using moderateScale by default) ---

/**
 * Provides a responsive value for padding.
 * Use moderateScale for subtle, proportional scaling.
 * @returns {number} The responsive padding value.
 */
export const responsivePadding = () => {
    // Override with slightly different values for distinct screen categories
    if (isSmallDevice) return moderateScale(12, 0.7); // Scale less aggressively
    if (isTablet) return moderateScale(20, 0.8);      // Scale a bit more
    return moderateScale(16);                       // Default for most phones
};

/**
 * Provides a responsive font size.
 * @param {number} size - The base font size.
 * @returns {number} The responsive font size.
 */
export const responsiveFontSize = (size) => {
    // Adjust the scaling factor based on the device category for font sizes
    if (isSmallDevice) return moderateScale(size, 0.6); // Slightly smaller fonts on small screens
    if (isTablet) return moderateScale(size, 0.9);      // Slightly larger fonts on tablets
    return moderateScale(size, 0.7);                   // Moderate scaling for standard phones
};

/**
 * Provides a responsive value for general spacing (margins, gaps).
 * @param {number} size - The base spacing unit.
 * @returns {number} The responsive spacing value.
 */
export const responsiveSpacing = (size) => {
    // For spacing, a consistent moderateScale is usually best
    return moderateScale(size);
};

// **Key Fix:** Ensure you **import and use** these functions (e.g., `moderateScale(10)`, `responsivePadding()`) 
// in your component's StyleSheet for the spacing to be correctly applied.