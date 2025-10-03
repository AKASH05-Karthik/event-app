import React, { useState, useEffect } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Provider as PaperProvider } from 'react-native-paper';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Ionicons } from '@expo/vector-icons';
import { ThemeProvider, useTheme } from './src/context/ThemeContext';
import { initializeEventCleanup } from './src/utils/eventCleanup';

// Import screens
import LoginScreen from './src/screens/LoginScreen';
import AdminDashboard from './src/screens/AdminDashboard';
import UserDashboard from './src/screens/UserDashboard';
import EventDetails from './src/screens/EventDetails';
import AddEvent from './src/screens/AddEvent';
import EditEvent from './src/screens/EditEvent';
import BookEvent from './src/screens/BookEvent';
import PaymentScreen from './src/screens/PaymentScreen';
import BillingReceipt from './src/screens/BillingReceipt';
import MyBookings from './src/screens/MyBookings';
import Profile from './src/screens/Profile';
import Analytics from './src/screens/Analytics';
import Notifications from './src/screens/Notifications';
import HelpSupport from './src/screens/HelpSupport';
import About from './src/screens/About';
import Settings from './src/screens/Settings';

const Stack = createStackNavigator();
const Tab = createBottomTabNavigator();

// User Tab Navigator
function UserTabNavigator() {
  const { colors, isDarkMode } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Events') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Bookings') {
            iconName = focused ? 'book' : 'book-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={UserDashboard} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Events" 
        component={EventDetails} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Bookings" 
        component={MyBookings} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Profile" 
        component={Profile} 
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}

// Admin Tab Navigator
function AdminTabNavigator() {
  const { colors, isDarkMode } = useTheme();
  
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Dashboard') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'Events') {
            iconName = focused ? 'calendar' : 'calendar-outline';
          } else if (route.name === 'Analytics') {
            iconName = focused ? 'analytics' : 'analytics-outline';
          } else if (route.name === 'Notifications') {
            iconName = focused ? 'notifications' : 'notifications-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.textSecondary,
        tabBarStyle: {
          backgroundColor: colors.card,
          borderTopColor: colors.border,
          paddingBottom: 5,
          paddingTop: 5,
          height: 60,
        },
      })}
    >
      <Tab.Screen 
        name="Dashboard" 
        component={AdminDashboard} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Events" 
        component={EventDetails} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Analytics" 
        component={Analytics} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Notifications" 
        component={Notifications} 
        options={{ headerShown: false }}
      />
      <Tab.Screen 
        name="Profile" 
        component={Profile} 
        options={{ headerShown: false }}
      />
    </Tab.Navigator>
  );
}

function AppContent() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { setRole } = useTheme();

  useEffect(() => {
    checkLoginStatus();
    // Initialize automatic event cleanup system
    initializeEventCleanup();
  }, []);

  useEffect(() => {
    if (user) {
      setRole(user.role);
    }
  }, [user]);

  const checkLoginStatus = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error checking login status:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleLogin = async (userData) => {
    try {
      await AsyncStorage.setItem('user', JSON.stringify(userData));
      setUser(userData);
    } catch (error) {
      console.error('Error saving user data:', error);
    }
  };

  const handleLogout = async () => {
    try {
      await AsyncStorage.removeItem('user');
      setUser(null);
    } catch (error) {
      console.error('Error logging out:', error);
    }
  };

  // Create a context to pass logout function to screens
  const AuthContext = React.createContext();

  if (loading) {
    return null; // You can add a loading screen here
  }

  return (
    <PaperProvider>
      <NavigationContainer>
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          {!user ? (
            <Stack.Screen name="Login">
              {(props) => <LoginScreen {...props} onLogin={handleLogin} />}
            </Stack.Screen>
          ) : user.role === 'admin' ? (
            <>
              <Stack.Screen name="AdminTabs" component={AdminTabNavigator} />
              <Stack.Screen name="AddEvent" component={AddEvent} />
              <Stack.Screen name="EditEvent" component={EditEvent} />
              <Stack.Screen name="Settings" component={Settings} />
              <Stack.Screen name="HelpSupport" component={HelpSupport} />
              <Stack.Screen name="About" component={About} />
            </>
          ) : (
            <>
              <Stack.Screen name="UserTabs" component={UserTabNavigator} />
              <Stack.Screen name="BookEvent" component={BookEvent} />
              <Stack.Screen name="PaymentScreen" component={PaymentScreen} />
              <Stack.Screen name="BillingReceipt" component={BillingReceipt} />
              <Stack.Screen name="Settings" component={Settings} />
              <Stack.Screen name="HelpSupport" component={HelpSupport} />
              <Stack.Screen name="About" component={About} />
            </>
          )}
        </Stack.Navigator>
      </NavigationContainer>
    </PaperProvider>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
