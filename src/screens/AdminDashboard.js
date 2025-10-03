import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const AdminDashboard = ({ navigation }) => {
  const { colors, isDarkMode } = useTheme();
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
    loadEvents();
    loadBookings();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadEvents = async () => {
    try {
      const eventsData = await AsyncStorage.getItem('events');
      if (eventsData) {
        const parsedEvents = JSON.parse(eventsData);
        // Sort events by date (newest/upcoming first)
        const sortedEvents = parsedEvents.sort((a, b) => {
          const dateA = new Date(a.date);
          const dateB = new Date(b.date);
          return dateB - dateA; // Descending order (newest first)
        });
        setEvents(sortedEvents);
      }
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const loadBookings = async () => {
    try {
      const bookingsData = await AsyncStorage.getItem('bookings');
      if (bookingsData) {
        setBookings(JSON.parse(bookingsData));
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const getTotalEvents = () => {
    return events.length;
  };

  const getTotalBookings = () => {
    return bookings.length;
  };

  const getTotalRevenue = () => {
    return bookings.reduce((total, booking) => total + booking.totalPrice, 0);
  };

  const getRecentEvents = () => {
    return events.slice(0, 3);
  };

  const renderEventCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.eventCard}
      onPress={() => navigation.navigate('EditEvent', { event: item })}
    >
      <View style={styles.eventIcon}>
        <Ionicons name="calendar" size={20} color="#10B981" />
      </View>
      <View style={styles.eventInfo}>
        <Text style={styles.eventTitle}>{item.title}</Text>
        <Text style={styles.eventDate}>{item.date}</Text>
        <View style={styles.eventTag}>
          <Text style={styles.eventTagText}>Seats: {item.availableSeats}/{item.totalSeats}</Text>
        </View>
      </View>
      <View style={styles.eventPrice}>
        <Text style={styles.eventPriceText}>₹{item.price}</Text>
      </View>
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingTop: 20,
      paddingBottom: 40,
      justifyContent: 'center',
      paddingHorizontal: 20,
    },
    headerContent: {
      marginTop: 20,
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    headerLeft: {
      flex: 1,
    },
    logoutButton: {
      padding: 8,
      borderRadius: 20,
      backgroundColor: 'rgba(255, 255, 255, 0.2)',
    },
    welcomeText: {
      fontSize: 16,
      color: 'white',
      marginBottom: 5,
    },
    userName: {
      fontSize: 28,
      fontWeight: 'bold',
      color: 'white',
    },
    content: {
      flex: 1,
      paddingHorizontal: 20,
      paddingTop: 10,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginTop: 10,
      marginBottom: 20,
    },
    statCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 15,
      width: '48%',
      marginBottom: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    statLabel: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 5,
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
    },
    actionButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    actionButton: {
      backgroundColor: colors.cardLight,
      borderRadius: 15,
      padding: 20,
      alignItems: 'center',
      flex: 1,
      marginHorizontal: 5,
    },
    expenseButton: {
      backgroundColor: '#FEE2E2',
    },
    actionButtonText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginTop: 10,
    },
    section: {
      marginBottom: 20,
    },
    sectionHeader: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: 15,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
    },
    viewAllText: {
      fontSize: 14,
      color: colors.secondary,
      fontWeight: '600',
    },
    eventCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 15,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'center',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    eventIcon: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.iconBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
    },
    eventInfo: {
      flex: 1,
    },
    eventTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 4,
    },
    eventDate: {
      fontSize: 14,
      color: colors.textSecondary,
      marginBottom: 8,
    },
    eventTag: {
      backgroundColor: colors.iconBg,
      paddingHorizontal: 8,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: 'flex-start',
    },
    eventTagText: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: '600',
    },
    eventPrice: {
      alignItems: 'flex-end',
    },
    eventPriceText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.primary,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <LinearGradient
        colors={isDarkMode ? [colors.gradient1, colors.gradient2] : ['#1E3A8A', '#3B82F6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            <Text style={styles.userName}>{user?.name || 'Admin User'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={async () => {
              try {
                await AsyncStorage.removeItem('user');
                // Reload the app to trigger re-authentication
                window.location.reload();
              } catch (error) {
                console.error('Error logging out:', error);
              }
            }}
          >
            <Ionicons name="log-out" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Stats Cards */}
        <View style={styles.statsGrid}>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Events</Text>
            <Text style={styles.statValue}>{getTotalEvents()}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Total Bookings</Text>
            <Text style={styles.statValue}>{getTotalBookings()}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Revenue</Text>
            <Text style={styles.statValue}>₹{getTotalRevenue()}</Text>
          </View>
          <View style={styles.statCard}>
            <Text style={styles.statLabel}>Active Events</Text>
            <Text style={styles.statValue}>{events.filter(e => e.availableSeats > 0).length}</Text>
          </View>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={styles.actionButton}
            onPress={() => navigation.navigate('AddEvent')}
          >
            <Ionicons name="add" size={30} color="#10B981" />
            <Text style={styles.actionButtonText}>Add Event</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, styles.expenseButton]}
            onPress={() => navigation.navigate('Events')}
          >
            <Ionicons name="list" size={30} color="#EF4444" />
            <Text style={styles.actionButtonText}>Manage Events</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Events Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Recent Events</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Events')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          {getRecentEvents().map((item) => (
            <View key={item.id.toString()}>
              {renderEventCard({ item })}
            </View>
          ))}
        </View>
        
        {/* Add bottom padding for tab bar */}
        <View style={{ height: 80 }} />
      </ScrollView>
    </SafeAreaView>
  );
};

export default AdminDashboard;
