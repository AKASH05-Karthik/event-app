import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  SafeAreaView,
  TouchableOpacity,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const Analytics = ({ navigation }) => {
  const { colors } = useTheme();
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
        setEvents(JSON.parse(eventsData));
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

  const getActiveEvents = () => {
    return events.filter(e => e.availableSeats > 0).length;
  };

  const getPopularEvents = () => {
    const eventBookings = {};
    bookings.forEach(booking => {
      if (eventBookings[booking.eventId]) {
        eventBookings[booking.eventId] += booking.seats;
      } else {
        eventBookings[booking.eventId] = booking.seats;
      }
    });
    
    return Object.entries(eventBookings)
      .sort(([,a], [,b]) => b - a)
      .slice(0, 5)
      .map(([eventId, seats]) => {
        const event = events.find(e => e.id == eventId);
        return { ...event, totalBookings: seats };
      });
  };

  const renderStatCard = (title, value, icon, color) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Ionicons name={icon} size={24} color={color} />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      paddingHorizontal: 20,
      paddingVertical: 15,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    headerTitle: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
    },
    content: {
      flex: 1,
      padding: 20,
    },
    statsGrid: {
      flexDirection: 'row',
      flexWrap: 'wrap',
      justifyContent: 'space-between',
      marginBottom: 20,
    },
    statCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 15,
      width: '48%',
      marginBottom: 10,
      borderLeftWidth: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    statHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    statTitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginLeft: 8,
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
    },
    chartCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 20,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    },
    chartTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 15,
    },
    chartPlaceholder: {
      alignItems: 'center',
      paddingVertical: 40,
    },
    chartText: {
      fontSize: 24,
      fontWeight: 'bold',
      color: colors.text,
      marginTop: 10,
    },
    chartSubtext: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 5,
    },
    section: {
      marginBottom: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 15,
    },
    popularEventCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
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
    eventRank: {
      width: 40,
      height: 40,
      borderRadius: 20,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
    },
    rankNumber: {
      fontSize: 18,
      fontWeight: 'bold',
      color: 'white',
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
      marginBottom: 2,
    },
    eventBookings: {
      fontSize: 12,
      color: colors.primary,
    },
    eventRevenue: {
      alignItems: 'flex-end',
    },
    revenueText: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.primary,
    },
    actionsSection: {
      marginBottom: 20,
    },
    actionButtons: {
      flexDirection: 'row',
      justifyContent: 'space-between',
    },
    actionButton: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 20,
      alignItems: 'center',
      flex: 1,
      marginHorizontal: 5,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    actionText: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginTop: 10,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Analytics</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Stats Grid */}
        <View style={styles.statsGrid}>
          {renderStatCard('Total Events', getTotalEvents(), 'calendar', '#10B981')}
          {renderStatCard('Total Bookings', getTotalBookings(), 'book', '#3B82F6')}
          {renderStatCard('Revenue', `₹${getTotalRevenue()}`, 'cash', '#F59E0B')}
          {renderStatCard('Active Events', getActiveEvents(), 'checkmark-circle', '#10B981')}
        </View>

        {/* Revenue Chart Placeholder */}
        <View style={styles.chartCard}>
          <Text style={styles.chartTitle}>Revenue Overview</Text>
          <View style={styles.chartPlaceholder}>
            <Ionicons name="bar-chart" size={60} color="#6B7280" />
            <Text style={styles.chartText}>Revenue: ₹{getTotalRevenue()}</Text>
            <Text style={styles.chartSubtext}>From {getTotalBookings()} bookings</Text>
          </View>
        </View>

        {/* Popular Events */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Most Popular Events</Text>
          {getPopularEvents().map((event, index) => (
            <View key={event.id} style={styles.popularEventCard}>
              <View style={styles.eventRank}>
                <Text style={styles.rankNumber}>{index + 1}</Text>
              </View>
              <View style={styles.eventInfo}>
                <Text style={styles.eventTitle}>{event.title}</Text>
                <Text style={styles.eventDate}>{event.date}</Text>
                <Text style={styles.eventBookings}>{event.totalBookings} bookings</Text>
              </View>
              <View style={styles.eventRevenue}>
                <Text style={styles.revenueText}>₹{event.price * event.totalBookings}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Quick Actions */}
        <View style={styles.actionsSection}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionButtons}>
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Events')}
            >
              <Ionicons name="calendar" size={24} color="#10B981" />
              <Text style={styles.actionText}>Manage Events</Text>
            </TouchableOpacity>
            
            <TouchableOpacity 
              style={styles.actionButton}
              onPress={() => navigation.navigate('Dashboard')}
            >
              <Ionicons name="home" size={24} color="#3B82F6" />
              <Text style={styles.actionText}>Dashboard</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Analytics;
