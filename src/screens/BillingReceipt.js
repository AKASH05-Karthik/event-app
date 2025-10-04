import React, { useEffect, useRef } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  Animated,
  Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { useTheme } from '../context/ThemeContext';

const { width } = Dimensions.get('window');

const BillingReceipt = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { bookingDetails, receiptDetails } = route.params;
  
  // Animation values
  const fadeAnim = useRef(new Animated.Value(0)).current;
  const slideAnim = useRef(new Animated.Value(50)).current;
  const scaleAnim = useRef(new Animated.Value(0)).current;
  const rotateAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    // Entrance animations
    Animated.parallel([
      Animated.timing(fadeAnim, {
        toValue: 1,
        duration: 800,
        useNativeDriver: true,
      }),
      Animated.spring(slideAnim, {
        toValue: 0,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
      Animated.spring(scaleAnim, {
        toValue: 1,
        tension: 50,
        friction: 7,
        useNativeDriver: true,
      }),
    ]).start();

    // Continuous rotation for success icon
    Animated.loop(
      Animated.sequence([
        Animated.timing(rotateAnim, {
          toValue: 1,
          duration: 2000,
          useNativeDriver: true,
        }),
        Animated.timing(rotateAnim, {
          toValue: 0,
          duration: 0,
          useNativeDriver: true,
        }),
      ])
    ).start();
  }, []);

  const spin = rotateAnim.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  const handleDownload = async () => {
    try {
      console.log('📥 Starting receipt image download...');
      
      if (typeof window !== 'undefined' && window.document) {
        // Create a canvas to draw the receipt
        const canvas = document.createElement('canvas');
        canvas.width = 800;
        canvas.height = 1200;
        const ctx = canvas.getContext('2d');

        // Background
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        // Header - Green gradient background
        const gradient = ctx.createLinearGradient(0, 0, 0, 150);
        gradient.addColorStop(0, '#10B981');
        gradient.addColorStop(1, '#059669');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, 0, canvas.width, 150);

        // Success checkmark circle
        ctx.fillStyle = '#FFFFFF';
        ctx.beginPath();
        ctx.arc(400, 75, 35, 0, 2 * Math.PI);
        ctx.fill();
        
        // Checkmark
        ctx.strokeStyle = '#10B981';
        ctx.lineWidth = 4;
        ctx.beginPath();
        ctx.moveTo(385, 75);
        ctx.lineTo(395, 85);
        ctx.lineTo(415, 65);
        ctx.stroke();

        // Title
        ctx.fillStyle = '#FFFFFF';
        ctx.font = 'bold 36px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('PAYMENT RECEIPT', 400, 130);

        let yPos = 180;

        // Date
        ctx.fillStyle = '#6B7280';
        ctx.font = '16px Arial';
        ctx.fillText(receiptDetails.bookingDate, 400, yPos);
        yPos += 40;

        // Transaction IDs section
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('TRANSACTION DETAILS', 50, yPos);
        yPos += 30;

        ctx.fillStyle = '#374151';
        ctx.font = '14px Arial';
        ctx.fillText(`Booking ID: ${receiptDetails.bookingId}`, 50, yPos);
        yPos += 25;
        ctx.fillText(`Transaction ID: ${receiptDetails.transactionId}`, 50, yPos);
        yPos += 40;

        // Divider line
        ctx.strokeStyle = '#E5E7EB';
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(50, yPos);
        ctx.lineTo(750, yPos);
        ctx.stroke();
        yPos += 30;

        // Customer Details
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('CUSTOMER DETAILS', 50, yPos);
        yPos += 30;

        ctx.fillStyle = '#374151';
        ctx.font = '14px Arial';
        ctx.fillText(`Name: ${receiptDetails.userName}`, 50, yPos);
        yPos += 25;
        ctx.fillText(`Email: ${receiptDetails.userEmail}`, 50, yPos);
        yPos += 25;
        ctx.fillText(`Phone: ${receiptDetails.userPhone}`, 50, yPos);
        yPos += 40;

        // Divider line
        ctx.beginPath();
        ctx.moveTo(50, yPos);
        ctx.lineTo(750, yPos);
        ctx.stroke();
        yPos += 30;

        // Event Details
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('EVENT DETAILS', 50, yPos);
        yPos += 30;

        ctx.fillStyle = '#374151';
        ctx.font = 'bold 16px Arial';
        ctx.fillText(receiptDetails.eventName, 50, yPos);
        yPos += 30;

        ctx.font = '14px Arial';
        ctx.fillText(`Date: ${receiptDetails.eventDate}`, 50, yPos);
        yPos += 25;
        ctx.fillText(`Time: ${receiptDetails.eventTime}`, 50, yPos);
        yPos += 25;
        ctx.fillText(`Venue: ${receiptDetails.eventLocation}`, 50, yPos);
        yPos += 40;

        // Divider line
        ctx.beginPath();
        ctx.moveTo(50, yPos);
        ctx.lineTo(750, yPos);
        ctx.stroke();
        yPos += 30;

        // Payment Details
        ctx.fillStyle = '#1F2937';
        ctx.font = 'bold 18px Arial';
        ctx.fillText('PAYMENT DETAILS', 50, yPos);
        yPos += 30;

        ctx.fillStyle = '#374151';
        ctx.font = '14px Arial';
        ctx.fillText(`Number of Seats: ${receiptDetails.seats}`, 50, yPos);
        ctx.textAlign = 'right';
        ctx.fillText(`₹${receiptDetails.pricePerSeat}`, 750, yPos);
        yPos += 25;

        ctx.textAlign = 'left';
        ctx.fillText(`Price per Seat:`, 50, yPos);
        yPos += 25;
        ctx.fillText(`Payment Method: ${receiptDetails.paymentMethod}`, 50, yPos);
        yPos += 40;

        // Total Amount Box
        ctx.fillStyle = '#DBEAFE';
        ctx.fillRect(50, yPos, 700, 80);
        
        ctx.fillStyle = '#1E3A8A';
        ctx.font = 'bold 20px Arial';
        ctx.textAlign = 'left';
        ctx.fillText('TOTAL AMOUNT PAID', 70, yPos + 35);
        
        ctx.font = 'bold 32px Arial';
        ctx.textAlign = 'right';
        ctx.fillText(`₹${receiptDetails.totalAmount}`, 730, yPos + 50);
        yPos += 110;

        // Footer note
        ctx.fillStyle = '#6B7280';
        ctx.font = 'italic 14px Arial';
        ctx.textAlign = 'center';
        ctx.fillText('Please show this receipt at the venue entrance', 400, yPos);
        yPos += 30;
        ctx.fillText('Thank you for booking with us!', 400, yPos);
        yPos += 25;
        ctx.font = 'bold 14px Arial';
        ctx.fillText('Event Management System', 400, yPos);

        // Convert canvas to blob and download
        canvas.toBlob((blob) => {
          const url = window.URL.createObjectURL(blob);
          const link = document.createElement('a');
          link.href = url;
          link.download = `Receipt_${receiptDetails.bookingId}.jpg`;
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
          window.URL.revokeObjectURL(url);
          
          Alert.alert(
            'Receipt Downloaded! ✅',
            `Your receipt has been saved as:\nReceipt_${receiptDetails.bookingId}.jpg`,
            [{ text: 'OK' }]
          );
        }, 'image/jpeg', 0.95);
      } else {
        Alert.alert('Error', 'Download is only available on web platform');
      }
      
      console.log('✅ Receipt image download completed');
    } catch (error) {
      console.error('Error downloading receipt:', error);
      Alert.alert('Error', 'Failed to download receipt. Please try again.');
    }
  };

  const handleShare = () => {
    Alert.alert(
      'Share Receipt',
      'Receipt will be shared via email, SMS, and WhatsApp',
      [{ text: 'OK' }]
    );
    console.log('📤 Sharing receipt:', receiptDetails);
  };

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      {/* Header */}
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
        <TouchableOpacity onPress={() => navigation.navigate('UserTabs', { screen: 'Bookings' })}>
          <Ionicons name="close" size={28} color={colors.text} />
        </TouchableOpacity>
        <Text style={{
          fontSize: 20,
          fontWeight: 'bold',
          color: colors.text,
        }}>Payment Receipt</Text>
        <TouchableOpacity onPress={handleShare}>
          <Ionicons name="share-social" size={24} color={colors.primary} />
        </TouchableOpacity>
      </View>

      <View style={styles.content}>
        {/* Compact Success Banner */}
        <Animated.View style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }, { scale: scaleAnim }],
        }}>
          <LinearGradient
            colors={colors.isDark ? ['#065F46', '#047857', '#10B981'] : ['#10B981', '#34D399', '#6EE7B7']}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 1 }}
            style={{
              borderRadius: 16,
              padding: 20,
              marginBottom: 15,
              alignItems: 'center',
              shadowColor: '#10B981',
              shadowOffset: { width: 0, height: 4 },
              shadowOpacity: 0.3,
              shadowRadius: 8,
              elevation: 8,
            }}
          >
            <Animated.View style={{
              transform: [{ rotate: spin }],
              marginBottom: 8,
            }}>
              <View style={{
                backgroundColor: 'white',
                borderRadius: 40,
                padding: 10,
              }}>
                <Ionicons name="checkmark-circle" size={50} color="#10B981" />
              </View>
            </Animated.View>
            
            <Text style={{
              fontSize: 24,
              fontWeight: 'bold',
              color: 'white',
              marginBottom: 4,
            }}>Payment Successful!</Text>
            
            <Text style={{
              fontSize: 14,
              color: 'white',
              fontWeight: '600',
            }}>✓ Booking Confirmed</Text>
          </LinearGradient>
        </Animated.View>

        {/* Modern Receipt Card */}
        <Animated.View style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}>
          <View style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            overflow: 'hidden',
            marginBottom: 20,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 4 },
            shadowOpacity: 0.15,
            shadowRadius: 12,
            elevation: 8,
            borderWidth: 1,
            borderColor: colors.isDark ? '#374151' : '#E5E7EB',
          }}>
            {/* Compact Header */}
            <View style={{
              padding: 15,
              alignItems: 'center',
              borderBottomWidth: 1,
              borderBottomColor: colors.border,
              borderStyle: 'dashed',
            }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <Ionicons name="receipt" size={20} color={colors.primary} />
                <Text style={{
                  fontSize: 18,
                  fontWeight: 'bold',
                  color: colors.text,
                  marginLeft: 6,
                }}>BOOKING RECEIPT</Text>
              </View>
              <Text style={{
                fontSize: 11,
                color: colors.textSecondary,
              }}>{receiptDetails.bookingDate}</Text>
            </View>

            <View style={{ padding: 15 }}>
            {/* Compact Transaction IDs */}
            <View style={{ marginBottom: 12 }}>
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
                <View style={{ flex: 1, marginRight: 6 }}>
                  <View style={{
                    backgroundColor: colors.isDark ? '#1F2937' : '#F9FAFB',
                    padding: 10,
                    borderRadius: 8,
                    borderLeftWidth: 3,
                    borderLeftColor: '#10B981',
                  }}>
                    <Text style={{ fontSize: 10, color: colors.textSecondary, marginBottom: 2 }}>Booking ID</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: colors.text }} numberOfLines={1}>
                      #{receiptDetails.bookingId}
                    </Text>
                  </View>
                </View>
                <View style={{ flex: 1, marginLeft: 6 }}>
                  <View style={{
                    backgroundColor: colors.isDark ? '#1F2937' : '#F9FAFB',
                    padding: 10,
                    borderRadius: 8,
                    borderLeftWidth: 3,
                    borderLeftColor: '#3B82F6',
                  }}>
                    <Text style={{ fontSize: 10, color: colors.textSecondary, marginBottom: 2 }}>Transaction ID</Text>
                    <Text style={{ fontSize: 12, fontWeight: 'bold', color: colors.text }} numberOfLines={1}>
                      {receiptDetails.transactionId.substring(0, 12)}...
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            {/* Compact Customer & Event Info */}
            <View style={{ marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border, borderStyle: 'dashed' }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 6 }}>
                <Ionicons name="person" size={14} color={colors.textSecondary} />
                <Text style={{ fontSize: 13, color: colors.text, marginLeft: 6, fontWeight: '600' }}>
                  {receiptDetails.userName}
                </Text>
              </View>
              <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                <Ionicons name="mail" size={14} color={colors.textSecondary} />
                <Text style={{ fontSize: 11, color: colors.textSecondary, marginLeft: 6 }} numberOfLines={1}>
                  {receiptDetails.userEmail}
                </Text>
              </View>
            </View>

            {/* Event Details Compact */}
            <View style={{ marginBottom: 12, paddingBottom: 12, borderBottomWidth: 1, borderBottomColor: colors.border, borderStyle: 'dashed' }}>
              <View style={{
                backgroundColor: colors.isDark ? '#1E3A8A' : '#DBEAFE',
                padding: 12,
                borderRadius: 10,
                borderLeftWidth: 4,
                borderLeftColor: '#3B82F6',
              }}>
                <Text style={{ fontSize: 14, fontWeight: 'bold', color: colors.text, marginBottom: 8 }} numberOfLines={1}>
                  🎉 {receiptDetails.eventName}
                </Text>
                <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 4 }}>
                  <Ionicons name="calendar-outline" size={12} color={colors.textSecondary} />
                  <Text style={{ fontSize: 11, color: colors.text, marginLeft: 6 }}>
                    {receiptDetails.eventDate}
                  </Text>
                  <Ionicons name="time-outline" size={12} color={colors.textSecondary} style={{ marginLeft: 12 }} />
                  <Text style={{ fontSize: 11, color: colors.text, marginLeft: 6 }}>
                    {receiptDetails.eventTime}
                  </Text>
                </View>
                <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                  <Ionicons name="location-outline" size={12} color={colors.textSecondary} />
                  <Text style={{ fontSize: 11, color: colors.text, marginLeft: 6, flex: 1 }} numberOfLines={1}>
                    {receiptDetails.eventLocation}
                  </Text>
                </View>
              </View>
            </View>

            {/* Payment Summary Compact */}
            <View style={{ marginBottom: 12 }}>
              <View style={{
                backgroundColor: colors.isDark ? '#1F2937' : '#F9FAFB',
                padding: 10,
                borderRadius: 8,
              }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 6 }}>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>Seats ({receiptDetails.seats})</Text>
                  <Text style={{ fontSize: 11, color: colors.text, fontWeight: '600' }}>{receiptDetails.seats} × ₹{receiptDetails.pricePerSeat}</Text>
                </View>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
                  <Text style={{ fontSize: 11, color: colors.textSecondary }}>Payment via</Text>
                  <Text style={{ fontSize: 11, color: colors.text, fontWeight: '600', textTransform: 'uppercase' }}>{receiptDetails.paymentMethod}</Text>
                </View>
              </View>
            </View>

            {/* Total Amount Compact */}
            <LinearGradient
              colors={colors.isDark ? ['#065F46', '#047857'] : ['#10B981', '#34D399']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={{
                borderRadius: 12,
                padding: 15,
                marginBottom: 10,
                shadowColor: '#10B981',
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 6,
                elevation: 4,
              }}
            >
              <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                <Text style={{
                  fontSize: 12,
                  color: 'rgba(255, 255, 255, 0.9)',
                }}>Total Amount Paid</Text>
                <Text style={{
                  fontSize: 24,
                  fontWeight: 'bold',
                  color: 'white',
                }}>₹{receiptDetails.totalAmount}</Text>
              </View>
            </LinearGradient>

            {/* Important Note Compact */}
            <View style={{
              backgroundColor: colors.isDark ? '#FEF3C7' : '#FFFBEB',
              padding: 10,
              borderRadius: 8,
              borderLeftWidth: 3,
              borderLeftColor: '#F59E0B',
            }}>
              <Text style={{
                fontSize: 10,
                color: colors.isDark ? '#92400E' : '#78350F',
                lineHeight: 14,
              }}>
                📱 Show this at venue entrance{"\n"}
                💾 Download for offline access
              </Text>
            </View>
          </View>
        </View>
        </Animated.View>

        {/* Compact Action Buttons */}
        <Animated.View style={{
          opacity: fadeAnim,
          transform: [{ translateY: slideAnim }],
        }}>
          <View style={{ flexDirection: 'row', marginBottom: 10 }}>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: colors.primary,
                borderRadius: 12,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginRight: 8,
                shadowColor: colors.primary,
                shadowOffset: { width: 0, height: 2 },
                shadowOpacity: 0.3,
                shadowRadius: 4,
                elevation: 4,
              }}
              onPress={handleDownload}
            >
              <Ionicons name="download" size={20} color="white" />
              <Text style={{
                color: 'white',
                fontSize: 14,
                fontWeight: 'bold',
                marginLeft: 6,
              }}>Download</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: colors.card,
                borderRadius: 12,
                padding: 14,
                flexDirection: 'row',
                alignItems: 'center',
                justifyContent: 'center',
                marginLeft: 8,
                borderWidth: 2,
                borderColor: colors.primary,
              }}
              onPress={() => navigation.navigate('UserTabs', { screen: 'Bookings' })}
            >
              <Ionicons name="list" size={20} color={colors.primary} />
              <Text style={{
                color: colors.primary,
                fontSize: 14,
                fontWeight: 'bold',
                marginLeft: 6,
              }}>Bookings</Text>
            </TouchableOpacity>
          </View>
          
          <Text style={{
            fontSize: 12,
            color: colors.textSecondary,
            textAlign: 'center',
            fontStyle: 'italic',
          }}>Thank you! Have a great time! 🎉</Text>
        </Animated.View>
      </View>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    padding: 20,
    justifyContent: 'center',
  },
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
});

export default BillingReceipt;
