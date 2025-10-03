import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const PaymentScreen = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { event, seats, user, totalAmount } = route.params;
  
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiryDate, setExpiryDate] = useState('');
  const [cvv, setCvv] = useState('');
  const [upiId, setUpiId] = useState('');
  const [processing, setProcessing] = useState(false);

  const handlePayment = async () => {
    console.log('🔵 PAY BUTTON CLICKED - handlePayment called');
    console.log('Payment Method:', paymentMethod);
    
    // Validation
    if (paymentMethod === 'card') {
      if (!cardNumber || !cardName || !expiryDate || !cvv) {
        Alert.alert('Error', 'Please fill in all card details');
        return;
      }
      if (cardNumber.length < 16) {
        Alert.alert('Error', 'Please enter a valid card number');
        return;
      }
    } else if (paymentMethod === 'upi') {
      if (!upiId) {
        Alert.alert('Error', 'Please enter your UPI ID');
        return;
      }
    }
    // Wallet payment doesn't need additional validation

    console.log('=== PAYMENT STARTED ===');
    console.log('Payment Method:', paymentMethod);
    console.log('Event:', event);
    console.log('Seats:', seats);
    console.log('User:', user);
    console.log('Total Amount:', totalAmount);

    setProcessing(true);

    try {
      // Simulate payment processing
      console.log('Processing payment...');
      await new Promise(resolve => setTimeout(resolve, 2000));
      console.log('Payment processed');

      // Get existing bookings and events
      const bookingsData = await AsyncStorage.getItem('bookings');
      const eventsData = await AsyncStorage.getItem('events');
      const notificationsData = await AsyncStorage.getItem('notifications');
      
      console.log('Existing bookings:', bookingsData);
      console.log('Existing events:', eventsData);
      
      const bookings = bookingsData ? JSON.parse(bookingsData) : [];
      const events = eventsData ? JSON.parse(eventsData) : [];
      const notifications = notificationsData ? JSON.parse(notificationsData) : [];

      console.log('Parsed bookings count:', bookings.length);
      console.log('Parsed events count:', events.length);

      // Create new booking
      const newBooking = {
        id: Date.now(),
        userId: user.id,
        userName: user.name,
        userEmail: user.email,
        eventId: event.id,
        eventTitle: event.title,
        eventDate: event.date,
        eventTime: event.time,
        eventLocation: event.location,
        seats: seats,
        pricePerSeat: event.price,
        totalPrice: totalAmount,
        paymentMethod: paymentMethod,
        paymentStatus: 'completed',
        bookingDate: new Date().toISOString(),
        status: 'confirmed',
      };

      console.log('New booking created:', newBooking);

      // Add booking
      bookings.push(newBooking);
      console.log('Booking added to array. Total bookings:', bookings.length);
      
      await AsyncStorage.setItem('bookings', JSON.stringify(bookings));
      console.log('Bookings saved to AsyncStorage');

      // Update event available seats
      const eventIndex = events.findIndex(e => e.id === event.id);
      console.log('Event index found:', eventIndex);
      
      if (eventIndex !== -1) {
        const oldSeats = events[eventIndex].availableSeats;
        events[eventIndex].availableSeats -= seats;
        console.log(`Updated seats: ${oldSeats} -> ${events[eventIndex].availableSeats}`);
        await AsyncStorage.setItem('events', JSON.stringify(events));
        console.log('Events updated in AsyncStorage');
      }

      // Generate booking receipt details
      const receiptDetails = {
        bookingId: newBooking.id,
        transactionId: `TXN${Date.now()}`,
        bookingDate: new Date().toLocaleString('en-IN', { 
          dateStyle: 'medium', 
          timeStyle: 'short' 
        }),
        eventName: event.title,
        eventDate: event.date,
        eventTime: event.time,
        eventLocation: event.location,
        seats: seats,
        pricePerSeat: event.price,
        totalAmount: totalAmount,
        paymentMethod: paymentMethod.toUpperCase(),
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phone || 'Not provided',
      };

      // Create detailed admin notification with user information
      const adminNotification = {
        id: Date.now() + 1,
        type: 'new_booking',
        title: 'New Booking Received',
        message: `${user.name} booked ${seats} seat(s) for "${event.title}". Revenue: ₹${totalAmount}`,
        eventTitle: event.title,
        eventDate: event.date,
        eventTime: event.time,
        userName: user.name,
        userEmail: user.email,
        userPhone: user.phone || 'N/A',
        userId: user.id,
        seats: seats,
        revenue: totalAmount,
        bookingId: newBooking.id,
        transactionId: receiptDetails.transactionId,
        paymentMethod: paymentMethod,
        timestamp: new Date().toISOString(),
        read: false,
      };

      notifications.push(adminNotification);
      await AsyncStorage.setItem('notifications', JSON.stringify(notifications));
      console.log('Admin notification created:', adminNotification);

      // Simulate sending notifications to user
      console.log('=== SENDING USER NOTIFICATIONS ===');
      
      // Email notification
      console.log('📧 Sending Email to:', user.email);
      console.log('Email Subject: Booking Confirmation - ' + event.title);
      console.log('Email Body:', {
        greeting: `Dear ${user.name},`,
        message: 'Your booking has been confirmed!',
        receipt: receiptDetails,
        footer: 'Thank you for using Event Management System'
      });

      // SMS notification
      console.log('📱 Sending SMS to:', user.phone || 'Phone not provided');
      console.log('SMS Message:', 
        `Booking Confirmed! Event: ${event.title}, Date: ${event.date}, Seats: ${seats}, Amount: ₹${totalAmount}. Booking ID: ${newBooking.id}`
      );

      // WhatsApp notification
      console.log('💬 Sending WhatsApp to:', user.phone || 'Phone not provided');
      console.log('WhatsApp Message:', {
        header: '✅ Booking Confirmed',
        body: `Hi ${user.name}! Your booking for "${event.title}" is confirmed.`,
        details: `📅 Date: ${event.date}\n⏰ Time: ${event.time}\n📍 Location: ${event.location}\n🎫 Seats: ${seats}\n💰 Amount Paid: ₹${totalAmount}\n🆔 Booking ID: ${newBooking.id}`,
        footer: 'Show this message at the venue'
      });

      console.log('=== ALL NOTIFICATIONS SENT ===');

      setProcessing(false);
      console.log('=== PAYMENT COMPLETED SUCCESSFULLY ===');

      // Navigate to Billing Receipt page
      navigation.replace('BillingReceipt', {
        bookingDetails: newBooking,
        receiptDetails: receiptDetails,
      });

    } catch (error) {
      console.error('Error processing payment:', error);
      setProcessing(false);
      alert('Payment failed. Please try again.');
    }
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
        }}>Payment</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Order Summary */}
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
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Order Summary</Text>
          <View style={styles.summaryRow}>
            <Text style={{
              fontSize: 16,
              color: colors.textSecondary,
            }}>Event:</Text>
            <Text style={{
              fontSize: 16,
              fontWeight: '600',
              color: colors.text,
            }}>{event.title}</Text>
          </View>
          <View style={styles.summaryRow}>
            <Text style={{
              fontSize: 16,
              color: colors.textSecondary,
            }}>Seats:</Text>
            <Text style={{
              fontSize: 16,
              fontWeight: '600',
              color: colors.text,
            }}>{seats}</Text>
          </View>
          <View style={styles.summaryRow}>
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
          <View style={[styles.summaryRow, styles.totalRow, { borderTopColor: colors.border }]}>
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: colors.text,
            }}>Total Amount:</Text>
            <Text style={styles.totalValue}>₹{totalAmount}</Text>
          </View>
        </View>

        {/* Payment Method Selection */}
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
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Select Payment Method</Text>
          
          <TouchableOpacity 
            style={[styles.methodOption, {
              borderColor: paymentMethod === 'card' ? '#10B981' : colors.border,
              backgroundColor: paymentMethod === 'card' ? (colors.isDark ? '#065F46' : '#F0FDF4') : 'transparent',
            }]}
            onPress={() => setPaymentMethod('card')}
          >
            <Ionicons name="card" size={24} color={paymentMethod === 'card' ? '#10B981' : colors.textSecondary} />
            <Text style={{
              fontSize: 16,
              color: paymentMethod === 'card' ? '#10B981' : colors.text,
              marginLeft: 15,
              flex: 1,
              fontWeight: paymentMethod === 'card' ? '600' : 'normal',
            }}>
              Credit/Debit Card
            </Text>
            {paymentMethod === 'card' && <Ionicons name="checkmark-circle" size={24} color="#10B981" />}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.methodOption, {
              borderColor: paymentMethod === 'upi' ? '#10B981' : colors.border,
              backgroundColor: paymentMethod === 'upi' ? (colors.isDark ? '#065F46' : '#F0FDF4') : 'transparent',
            }]}
            onPress={() => setPaymentMethod('upi')}
          >
            <Ionicons name="phone-portrait" size={24} color={paymentMethod === 'upi' ? '#10B981' : colors.textSecondary} />
            <Text style={{
              fontSize: 16,
              color: paymentMethod === 'upi' ? '#10B981' : colors.text,
              marginLeft: 15,
              flex: 1,
              fontWeight: paymentMethod === 'upi' ? '600' : 'normal',
            }}>
              UPI
            </Text>
            {paymentMethod === 'upi' && <Ionicons name="checkmark-circle" size={24} color="#10B981" />}
          </TouchableOpacity>

          <TouchableOpacity 
            style={[styles.methodOption, {
              borderColor: paymentMethod === 'wallet' ? '#10B981' : colors.border,
              backgroundColor: paymentMethod === 'wallet' ? (colors.isDark ? '#065F46' : '#F0FDF4') : 'transparent',
            }]}
            onPress={() => setPaymentMethod('wallet')}
          >
            <Ionicons name="wallet" size={24} color={paymentMethod === 'wallet' ? '#10B981' : colors.textSecondary} />
            <Text style={{
              fontSize: 16,
              color: paymentMethod === 'wallet' ? '#10B981' : colors.text,
              marginLeft: 15,
              flex: 1,
              fontWeight: paymentMethod === 'wallet' ? '600' : 'normal',
            }}>
              Wallet
            </Text>
            {paymentMethod === 'wallet' && <Ionicons name="checkmark-circle" size={24} color="#10B981" />}
          </TouchableOpacity>
        </View>

        {/* Payment Details Form */}
        {paymentMethod === 'card' && (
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
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 15,
            }}>Card Details</Text>
            
            <View style={styles.inputGroup}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Card Number</Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 15,
                  fontSize: 16,
                  backgroundColor: colors.card,
                  color: colors.text,
                }}
                placeholder="1234 5678 9012 3456"
                placeholderTextColor={colors.textSecondary}
                value={cardNumber}
                onChangeText={(text) => setCardNumber(text.replace(/[^0-9]/g, '').slice(0, 16))}
                keyboardType="numeric"
                maxLength={16}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Cardholder Name</Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 15,
                  fontSize: 16,
                  backgroundColor: colors.card,
                  color: colors.text,
                }}
                placeholder="John Doe"
                placeholderTextColor={colors.textSecondary}
                value={cardName}
                onChangeText={setCardName}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 8,
                }}>Expiry Date</Text>
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 15,
                    fontSize: 16,
                    backgroundColor: colors.card,
                    color: colors.text,
                  }}
                  placeholder="MM/YY"
                  placeholderTextColor={colors.textSecondary}
                  value={expiryDate}
                  onChangeText={(text) => {
                    let formatted = text.replace(/[^0-9]/g, '');
                    if (formatted.length >= 2) {
                      formatted = formatted.slice(0, 2) + '/' + formatted.slice(2, 4);
                    }
                    setExpiryDate(formatted);
                  }}
                  maxLength={5}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 8,
                }}>CVV</Text>
                <TextInput
                  style={{
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 15,
                    fontSize: 16,
                    backgroundColor: colors.card,
                    color: colors.text,
                  }}
                  placeholder="123"
                  placeholderTextColor={colors.textSecondary}
                  value={cvv}
                  onChangeText={(text) => setCvv(text.replace(/[^0-9]/g, '').slice(0, 3))}
                  keyboardType="numeric"
                  maxLength={3}
                  secureTextEntry
                />
              </View>
            </View>
          </View>
        )}

        {paymentMethod === 'upi' && (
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
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 15,
            }}>UPI Details</Text>
            
            <View style={styles.inputGroup}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>UPI ID</Text>
              <TextInput
                style={{
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 15,
                  fontSize: 16,
                  backgroundColor: colors.card,
                  color: colors.text,
                }}
                placeholder="yourname@upi"
                placeholderTextColor={colors.textSecondary}
                value={upiId}
                onChangeText={setUpiId}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>
          </View>
        )}

        {paymentMethod === 'wallet' && (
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
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 15,
            }}>Wallet Payment</Text>
            <Text style={{
              fontSize: 16,
              color: colors.textSecondary,
              lineHeight: 24,
            }}>
              You will be redirected to your wallet app to complete the payment.
            </Text>
          </View>
        )}

        <TouchableOpacity 
          style={[styles.payButton, processing && styles.payButtonDisabled]} 
          onPress={handlePayment}
          disabled={processing}
        >
          <Text style={styles.payButtonText}>
            {processing ? 'Processing...' : `Pay ₹${totalAmount}`}
          </Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 20,
  },
  summaryRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 10,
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
  methodOption: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 15,
    borderRadius: 12,
    borderWidth: 2,
    marginBottom: 10,
  },
  inputGroup: {
    marginBottom: 15,
  },
  row: {
    flexDirection: 'row',
  },
  payButton: {
    backgroundColor: '#10B981',
    borderRadius: 12,
    padding: 18,
    alignItems: 'center',
    marginBottom: 30,
  },
  payButtonDisabled: {
    backgroundColor: '#9CA3AF',
  },
  payButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
  },
});

export default PaymentScreen;
