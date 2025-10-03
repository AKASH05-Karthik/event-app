import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const MyBookings = ({ navigation }) => {
  const { colors } = useTheme();
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    if (user) {
      loadBookings();
    }
  }, [user]);

  // Reload bookings when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        loadBookings();
      }
    }, [user])
  );

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        console.log('User loaded in MyBookings:', parsedUser);
        setUser(parsedUser);
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const loadBookings = async () => {
    try {
      console.log('Loading bookings for user:', user?.id);
      const bookingsData = await AsyncStorage.getItem('bookings');
      console.log('Raw bookings data:', bookingsData);
      
      if (bookingsData) {
        const allBookings = JSON.parse(bookingsData);
        console.log('All bookings:', allBookings);
        console.log('Filtering for userId:', user?.id);
        
        const userBookings = allBookings.filter(booking => booking.userId === user?.id);
        console.log('User bookings found:', userBookings.length);
        console.log('User bookings:', userBookings);
        
        setBookings(userBookings);
      } else {
        console.log('No bookings data found');
        setBookings([]);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const handleCancelBooking = (booking) => {
    Alert.alert(
      'Cancel Booking',
      'Are you sure you want to cancel this booking?',
      [
        { text: 'No', style: 'cancel' },
        { 
          text: 'Yes', 
          style: 'destructive',
          onPress: async () => {
            try {
              // Get current bookings and events
              const bookingsData = await AsyncStorage.getItem('bookings');
              const eventsData = await AsyncStorage.getItem('events');
              
              const allBookings = bookingsData ? JSON.parse(bookingsData) : [];
              const events = eventsData ? JSON.parse(eventsData) : [];

              // Remove booking
              const updatedBookings = allBookings.filter(b => b.id !== booking.id);
              await AsyncStorage.setItem('bookings', JSON.stringify(updatedBookings));

              // Update event available seats
              const eventIndex = events.findIndex(e => e.id === booking.eventId);
              if (eventIndex !== -1) {
                events[eventIndex].availableSeats += booking.seats;
                await AsyncStorage.setItem('events', JSON.stringify(events));
              }

              // Reload bookings
              loadBookings();
              
              Alert.alert('Success', 'Booking cancelled successfully');
            } catch (error) {
              console.error('Error cancelling booking:', error);
              Alert.alert('Error', 'Failed to cancel booking');
            }
          }
        }
      ]
    );
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return '#10B981';
      case 'cancelled':
        return '#EF4444';
      case 'pending':
        return '#F59E0B';
      default:
        return '#6B7280';
    }
  };

  const renderBookingCard = ({ item }) => (
    <View style={{
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 20,
      marginBottom: 15,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 2 },
      shadowOpacity: 0.1,
      shadowRadius: 3.84,
      elevation: 5,
    }}>
      <View style={styles.bookingHeader}>
        <View style={styles.eventIcon}>
          <Ionicons name="calendar" size={20} color="#10B981" />
        </View>
        <View style={styles.bookingInfo}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 5,
          }}>{item.eventTitle}</Text>
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
            marginBottom: 3,
          }}>{item.eventDate} at {item.eventTime}</Text>
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
          }}>{item.eventLocation}</Text>
        </View>
        <View style={styles.bookingActions}>
          <TouchableOpacity 
            onPress={() => handleCancelBooking(item)}
            style={styles.cancelButton}
          >
            <Ionicons name="trash" size={16} color="#EF4444" />
          </TouchableOpacity>
        </View>
      </View>
      
      <View style={[styles.bookingDetails, { borderTopColor: colors.border }]}>
        <View style={styles.detailRow}>
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
          }}>Seats:</Text>
          <Text style={{
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
          }}>{item.seats}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
          }}>Price per seat:</Text>
          <Text style={{
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
          }}>₹{item.pricePerSeat}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
          }}>Total Amount:</Text>
          <Text style={styles.totalValue}>₹{item.totalPrice}</Text>
        </View>
        <View style={styles.detailRow}>
          <Text style={styles.detailLabel}>Status:</Text>
          <View style={[styles.statusTag, { backgroundColor: getStatusColor(item.status) + '20' }]}>
            <Text style={[styles.statusText, { color: getStatusColor(item.status) }]}>
              {item.status.toUpperCase()}
            </Text>
          </View>
        </View>
        <View style={styles.detailRow}>
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
          }}>Booking Date:</Text>
          <Text style={{
            fontSize: 14,
            fontWeight: '600',
            color: colors.text,
          }}>
            {new Date(item.bookingDate).toLocaleDateString()}
          </Text>
        </View>
      </View>
    </View>
  );

  const getTotalSpent = () => {
    return bookings.reduce((total, booking) => total + booking.totalPrice, 0);
  };

  if (bookings.length === 0) {
    return (
      <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
        <View style={{
          paddingHorizontal: 20,
          paddingVertical: 15,
          backgroundColor: colors.card,
          borderBottomWidth: 1,
          borderBottomColor: colors.border,
        }}>
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: colors.text,
          }}>My Bookings</Text>
        </View>
        <View style={styles.emptyContainer}>
          <Ionicons name="calendar-outline" size={80} color={colors.textSecondary} />
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: colors.text,
            marginTop: 20,
            marginBottom: 10,
          }}>No Bookings Yet</Text>
          <Text style={{
            fontSize: 16,
            color: colors.textSecondary,
            textAlign: 'center',
            lineHeight: 24,
            marginBottom: 30,
          }}>
            Start exploring events and make your first booking!
          </Text>
          <TouchableOpacity 
            style={styles.exploreButton}
            onPress={() => navigation.navigate('Events')}
          >
            <Text style={styles.exploreButtonText}>Explore Events</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: colors.card,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}>
        <Text style={{
          fontSize: 24,
          fontWeight: 'bold',
          color: colors.text,
        }}>My Bookings</Text>
        <Text style={{
          fontSize: 16,
          color: colors.textSecondary,
          marginTop: 5,
        }}>{bookings.length} bookings</Text>
      </View>

      <View style={[styles.summaryCard, { backgroundColor: colors.isDark ? '#065F46' : '#D1FAE5' }]}>
        <Text style={{
          fontSize: 16,
          color: colors.isDark ? '#D1FAE5' : '#374151',
          fontWeight: '600',
          marginBottom: 10,
        }}>Total Spent</Text>
        <Text style={[styles.summaryAmount, { color: colors.isDark ? '#D1FAE5' : '#10B981' }]}>₹{getTotalSpent()}</Text>
        <Text style={{
          fontSize: 16,
          color: colors.isDark ? '#A7F3D0' : '#6B7280',
        }}>Keep exploring amazing events! 🎉</Text>
      </View>

      <FlatList
        data={bookings}
        renderItem={renderBookingCard}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  summaryCard: {
    borderRadius: 20,
    padding: 25,
    margin: 20,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  summaryAmount: {
    fontSize: 32,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  listContainer: {
    padding: 20,
  },
  bookingHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  eventIcon: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  bookingInfo: {
    flex: 1,
  },
  bookingActions: {
    flexDirection: 'row',
  },
  cancelButton: {
    padding: 8,
  },
  bookingDetails: {
    borderTopWidth: 1,
    paddingTop: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  totalValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
  statusTag: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  exploreButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    paddingHorizontal: 30,
    paddingVertical: 15,
  },
  exploreButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: 'bold',
  },
});

export default MyBookings;
