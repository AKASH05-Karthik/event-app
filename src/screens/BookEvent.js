import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

const BookEvent = ({ navigation, route }) => {
  const { event } = route.params;
  const [seats, setSeats] = useState(1);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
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

  const handleSeatChange = (change) => {
    const newSeats = seats + change;
    if (newSeats >= 1 && newSeats <= event.availableSeats) {
      setSeats(newSeats);
    }
  };

  const handleBooking = async () => {
    if (!user) {
      Alert.alert('Error', 'Please login to book events');
      return;
    }

    if (seats > event.availableSeats) {
      Alert.alert('Error', 'Not enough seats available');
      return;
    }

    try {
      // Get existing bookings and events
      const bookingsData = await AsyncStorage.getItem('bookings');
      const eventsData = await AsyncStorage.getItem('events');
      
      const bookings = bookingsData ? JSON.parse(bookingsData) : [];
      const events = eventsData ? JSON.parse(eventsData) : [];

      // Create new booking
      const newBooking = {
        id: Date.now(),
        userId: user.id,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        eventTime: event.time,
        eventLocation: event.location,
        seats: seats,
        pricePerSeat: event.price,
        totalPrice: event.price * seats,
        bookingDate: new Date().toISOString(),
        status: 'confirmed',
      };

      // Add booking
      bookings.push(newBooking);
      await AsyncStorage.setItem('bookings', JSON.stringify(bookings));

      // Update event available seats
      const eventIndex = events.findIndex(e => e.id === event.id);
      if (eventIndex !== -1) {
        events[eventIndex].availableSeats -= seats;
        await AsyncStorage.setItem('events', JSON.stringify(events));
      }

      Alert.alert(
        'Booking Confirmed!',
        `You have successfully booked ${seats} seat(s) for ${event.title}`,
        [
          { 
            text: 'OK', 
            onPress: () => navigation.navigate('UserTabs', { screen: 'Bookings' })
          }
        ]
      );
    } catch (error) {
      console.error('Error creating booking:', error);
      Alert.alert('Error', 'Failed to create booking');
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color="#1F2937" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Book Event</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={styles.eventCard}>
          <View style={styles.eventHeader}>
            <View style={styles.eventIcon}>
              <Ionicons name="calendar" size={24} color="#10B981" />
            </View>
            <View style={styles.eventInfo}>
              <Text style={styles.eventTitle}>{event.title}</Text>
              <Text style={styles.eventDate}>{event.date} at {event.time}</Text>
              <Text style={styles.eventLocation}>{event.location}</Text>
            </View>
          </View>
          
          <Text style={styles.eventDescription}>{event.description}</Text>
          
          <View style={styles.eventDetails}>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Category:</Text>
              <Text style={styles.detailValue}>{event.category}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Available Seats:</Text>
              <Text style={styles.detailValue}>{event.availableSeats}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={styles.detailLabel}>Price per seat:</Text>
              <Text style={styles.detailValue}>₹{event.price}</Text>
            </View>
          </View>
        </View>

        <View style={styles.bookingCard}>
          <Text style={styles.bookingTitle}>Booking Details</Text>
          
          <View style={styles.seatSelector}>
            <Text style={styles.seatLabel}>Number of Seats</Text>
            <View style={styles.seatControls}>
              <TouchableOpacity 
                style={[styles.seatButton, seats <= 1 && styles.seatButtonDisabled]}
                onPress={() => handleSeatChange(-1)}
                disabled={seats <= 1}
              >
                <Ionicons name="remove" size={20} color={seats <= 1 ? "#9CA3AF" : "#374151"} />
              </TouchableOpacity>
              
              <Text style={styles.seatCount}>{seats}</Text>
              
              <TouchableOpacity 
                style={[styles.seatButton, seats >= event.availableSeats && styles.seatButtonDisabled]}
                onPress={() => handleSeatChange(1)}
                disabled={seats >= event.availableSeats}
              >
                <Ionicons name="add" size={20} color={seats >= event.availableSeats ? "#9CA3AF" : "#374151"} />
              </TouchableOpacity>
            </View>
          </View>

          <View style={styles.priceBreakdown}>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Price per seat:</Text>
              <Text style={styles.priceValue}>₹{event.price}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={styles.priceLabel}>Number of seats:</Text>
              <Text style={styles.priceValue}>{seats}</Text>
            </View>
            <View style={[styles.priceRow, styles.totalRow]}>
              <Text style={styles.totalLabel}>Total Amount:</Text>
              <Text style={styles.totalValue}>₹{event.price * seats}</Text>
            </View>
          </View>

          <TouchableOpacity style={styles.bookButton} onPress={handleBooking}>
            <Text style={styles.bookButtonText}>Confirm Booking</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F3F4F6',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 20,
    paddingVertical: 15,
    backgroundColor: 'white',
    borderBottomWidth: 1,
    borderBottomColor: '#E5E7EB',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  content: {
    flex: 1,
    padding: 20,
  },
  eventCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  eventHeader: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 15,
  },
  eventIcon: {
    width: 50,
    height: 50,
    borderRadius: 12,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  eventInfo: {
    flex: 1,
  },
  eventTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 5,
  },
  eventDate: {
    fontSize: 16,
    color: '#6B7280',
    marginBottom: 3,
  },
  eventLocation: {
    fontSize: 16,
    color: '#6B7280',
  },
  eventDescription: {
    fontSize: 16,
    color: '#374151',
    lineHeight: 24,
    marginBottom: 20,
  },
  eventDetails: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  detailLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  detailValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1F2937',
  },
  bookingCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  bookingTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 20,
  },
  seatSelector: {
    marginBottom: 20,
  },
  seatLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 10,
  },
  seatControls: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  seatButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#F3F4F6',
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#D1D5DB',
  },
  seatButtonDisabled: {
    backgroundColor: '#F9FAFB',
    borderColor: '#E5E7EB',
  },
  seatCount: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
    marginHorizontal: 20,
    minWidth: 40,
    textAlign: 'center',
  },
  priceBreakdown: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 15,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  priceLabel: {
    fontSize: 16,
    color: '#6B7280',
  },
  priceValue: {
    fontSize: 16,
    color: '#1F2937',
  },
  totalRow: {
    borderTopWidth: 1,
    borderTopColor: '#E5E7EB',
    paddingTop: 10,
    marginTop: 10,
  },
  totalLabel: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  totalValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#10B981',
  },
  bookButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    padding: 15,
    alignItems: 'center',
  },
  bookButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default BookEvent;
