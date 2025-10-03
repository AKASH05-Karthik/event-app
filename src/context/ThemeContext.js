import React, { createContext, useState, useContext, useEffect } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ThemeContext = createContext();

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export const ThemeProvider = ({ children }) => {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [userRole, setUserRole] = useState(null);

  useEffect(() => {
    loadThemePreference();
  }, [userRole]);

  const loadThemePreference = async () => {
    try {
      if (userRole) {
        const themeKey = `darkMode_${userRole}`;
        const savedTheme = await AsyncStorage.getItem(themeKey);
        if (savedTheme !== null) {
          setIsDarkMode(JSON.parse(savedTheme));
        }
      }
    } catch (error) {
      console.error('Error loading theme preference:', error);
    }
  };

  const toggleTheme = async () => {
    try {
      const newTheme = !isDarkMode;
      setIsDarkMode(newTheme);
      
      if (userRole) {
        const themeKey = `darkMode_${userRole}`;
        await AsyncStorage.setItem(themeKey, JSON.stringify(newTheme));
        console.log(`Theme saved for ${userRole}:`, newTheme);
      }
    } catch (error) {
      console.error('Error saving theme preference:', error);
    }
  };

  const setRole = (role) => {
    setUserRole(role);
  };

  const colors = {
    light: {
      background: '#F3F4F6',
      card: '#FFFFFF',
      text: '#1F2937',
      textSecondary: '#6B7280',
      border: '#E5E7EB',
      primary: '#10B981',
      secondary: '#3B82F6',
      danger: '#EF4444',
      warning: '#F59E0B',
      success: '#10B981',
      gradient1: '#1E3A8A',
      gradient2: '#3B82F6',
      cardLight: '#D1FAE5',
      iconBg: '#D1FAE5',
    },
    dark: {
      background: '#111827',
      card: '#1F2937',
      text: '#F9FAFB',
      textSecondary: '#D1D5DB',
      border: '#374151',
      primary: '#10B981',
      secondary: '#60A5FA',
      danger: '#F87171',
      warning: '#FBBF24',
      success: '#34D399',
      gradient1: '#1E293B',
      gradient2: '#334155',
      cardLight: '#065F46',
      iconBg: '#064E3B',
    },
  };

  const theme = {
    isDarkMode,
    colors: isDarkMode ? colors.dark : colors.light,
    toggleTheme,
    setRole,
  };

  return (
    <ThemeContext.Provider value={theme}>
      {children}
    </ThemeContext.Provider>
  );
};
