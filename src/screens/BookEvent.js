import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
  TextInput,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const BookEvent = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { event } = route.params;
  const [seats, setSeats] = useState(1);
  const [user, setUser] = useState(null);
  
  // User details for booking
  const [userName, setUserName] = useState('');
  const [userEmail, setUserEmail] = useState('');
  const [userPhone, setUserPhone] = useState('');

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        // Pre-fill user details if available
        setUserName(parsedUser.name || '');
        setUserEmail(parsedUser.email || '');
        setUserPhone(parsedUser.phone || '');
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

  const handleBooking = () => {
    // Validate user details
    if (!userName.trim()) {
      Alert.alert('Error', 'Please enter your name');
      return;
    }

    if (!userEmail.trim()) {
      Alert.alert('Error', 'Please enter your email');
      return;
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(userEmail)) {
      Alert.alert('Error', 'Please enter a valid email address');
      return;
    }

    if (!userPhone.trim()) {
      Alert.alert('Error', 'Please enter your phone number');
      return;
    }

    // Basic phone validation (10 digits)
    const phoneRegex = /^[0-9]{10}$/;
    if (!phoneRegex.test(userPhone.replace(/\s/g, ''))) {
      Alert.alert('Error', 'Please enter a valid 10-digit phone number');
      return;
    }

    if (seats > event.availableSeats) {
      Alert.alert('Error', 'Not enough seats available');
      return;
    }

    // Create updated user object with entered details
    const bookingUser = {
      ...user,
      name: userName,
      email: userEmail,
      phone: userPhone,
    };

    // Navigate to payment screen with user details
    const totalAmount = event.price * seats;
    navigation.navigate('PaymentScreen', {
      event: event,
      seats: seats,
      user: bookingUser,
      totalAmount: totalAmount,
    });
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <View style={{
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        paddingHorizontal: 20,
        paddingVertical: 15,
        backgroundColor: colors.card,
        borderBottomWidth: 1,
        borderBottomColor: colors.border,
      }}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={{
          fontSize: 20,
          fontWeight: 'bold',
          color: colors.text,
        }}>Book Event</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        <View style={{
          backgroundColor: colors.card,
          borderRadius: 15,
          padding: 20,
          marginBottom: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        }}>
          <View style={styles.eventHeader}>
            <View style={styles.eventIcon}>
              <Ionicons name="calendar" size={24} color="#10B981" />
            </View>
            <View style={styles.eventInfo}>
              <Text style={{
                fontSize: 20,
                fontWeight: 'bold',
                color: colors.text,
                marginBottom: 5,
              }}>{event.title}</Text>
              <Text style={{
                fontSize: 16,
                color: colors.textSecondary,
                marginBottom: 3,
              }}>{event.date} at {event.time}</Text>
              <Text style={{
                fontSize: 16,
                color: colors.textSecondary,
              }}>{event.location}</Text>
            </View>
          </View>
          
          <Text style={{
            fontSize: 16,
            color: colors.text,
            lineHeight: 24,
            marginBottom: 20,
          }}>{event.description}</Text>
          
          <View style={[styles.eventDetails, { borderTopColor: colors.border }]}>
            <View style={styles.detailRow}>
              <Text style={{
                fontSize: 16,
                color: colors.textSecondary,
              }}>Category:</Text>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
              }}>{event.category}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={{
                fontSize: 16,
                color: colors.textSecondary,
              }}>Available Seats:</Text>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
              }}>{event.availableSeats}</Text>
            </View>
            <View style={styles.detailRow}>
              <Text style={{
                fontSize: 16,
                color: colors.textSecondary,
              }}>Price per seat:</Text>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
              }}>₹{event.price}</Text>
            </View>
          </View>
        </View>

        <View style={{
          backgroundColor: colors.card,
          borderRadius: 15,
          padding: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        }}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 20,
          }}>Booking Details</Text>
          
          <View style={styles.seatSelector}>
            <Text style={{
              fontSize: 16,
              fontWeight: '600',
              color: colors.text,
              marginBottom: 10,
            }}>Number of Seats</Text>
            <View style={styles.seatControls}>
              <TouchableOpacity 
                style={[styles.seatButton, { 
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                }, seats <= 1 && styles.seatButtonDisabled]}
                onPress={() => handleSeatChange(-1)}
                disabled={seats <= 1}
              >
                <Ionicons name="remove" size={20} color={seats <= 1 ? colors.textSecondary : colors.text} />
              </TouchableOpacity>
              
              <Text style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: colors.text,
                marginHorizontal: 20,
                minWidth: 40,
                textAlign: 'center',
              }}>{seats}</Text>
              
              <TouchableOpacity 
                style={[styles.seatButton, {
                  backgroundColor: colors.background,
                  borderColor: colors.border,
                }, seats >= event.availableSeats && styles.seatButtonDisabled]}
                onPress={() => handleSeatChange(1)}
                disabled={seats >= event.availableSeats}
              >
                <Ionicons name="add" size={20} color={seats >= event.availableSeats ? colors.textSecondary : colors.text} />
              </TouchableOpacity>
            </View>
          </View>

          {/* User Details Section */}
          <View style={{ marginTop: 20, marginBottom: 20 }}>
            <Text style={{
              fontSize: 16,
              fontWeight: '600',
              color: colors.text,
              marginBottom: 15,
            }}>Your Details</Text>

            <View style={{ marginBottom: 15 }}>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Full Name *</Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 12,
                  fontSize: 16,
                  backgroundColor: colors.card,
                  color: colors.text,
                }}
                placeholder="Enter your full name"
                placeholderTextColor={colors.textSecondary}
                value={userName}
                onChangeText={setUserName}
              />
            </View>

            <View style={{ marginBottom: 15 }}>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Email Address *</Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 12,
                  fontSize: 16,
                  backgroundColor: colors.card,
                  color: colors.text,
                }}
                placeholder="your.email@example.com"
                placeholderTextColor={colors.textSecondary}
                value={userEmail}
                onChangeText={setUserEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            <View style={{ marginBottom: 15 }}>
              <Text style={{
                fontSize: 14,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Phone Number *</Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 12,
                  fontSize: 16,
                  backgroundColor: colors.card,
                  color: colors.text,
                }}
                placeholder="10-digit mobile number"
                placeholderTextColor={colors.textSecondary}
                value={userPhone}
                onChangeText={setUserPhone}
                keyboardType="phone-pad"
                maxLength={10}
              />
            </View>
          </View>

          <View style={[styles.priceBreakdown, { borderTopColor: colors.border }]}>
            <View style={styles.priceRow}>
              <Text style={{
                fontSize: 16,
                color: colors.textSecondary,
              }}>Price per seat:</Text>
              <Text style={{
                fontSize: 16,
                color: colors.text,
              }}>₹{event.price}</Text>
            </View>
            <View style={styles.priceRow}>
              <Text style={{
                fontSize: 16,
                color: colors.textSecondary,
              }}>Number of seats:</Text>
              <Text style={{
                fontSize: 16,
                color: colors.text,
              }}>{seats}</Text>
            </View>
            <View style={[styles.priceRow, styles.totalRow, { borderTopColor: colors.border }]}>
              <Text style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: colors.text,
              }}>Total Amount:</Text>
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
  content: {
    flex: 1,
    padding: 20,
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
  eventDetails: {
    borderTopWidth: 1,
    paddingTop: 15,
  },
  detailRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  seatSelector: {
    marginBottom: 20,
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
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1,
  },
  seatButtonDisabled: {
    opacity: 0.5,
  },
  priceBreakdown: {
    borderTopWidth: 1,
    paddingTop: 15,
    marginBottom: 20,
  },
  priceRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  totalRow: {
    borderTopWidth: 1,
    paddingTop: 10,
    marginTop: 10,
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
