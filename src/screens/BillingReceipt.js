import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const BillingReceipt = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { bookingDetails, receiptDetails } = route.params;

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

      <ScrollView style={styles.content}>
        {/* Success Banner */}
        <View style={{
          backgroundColor: colors.isDark ? '#065F46' : '#D1FAE5',
          borderRadius: 15,
          padding: 20,
          marginBottom: 20,
          alignItems: 'center',
        }}>
          <Ionicons name="checkmark-circle" size={60} color="#10B981" />
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: colors.isDark ? '#D1FAE5' : '#10B981',
            marginTop: 10,
          }}>Payment Successful!</Text>
          <Text style={{
            fontSize: 16,
            color: colors.isDark ? '#A7F3D0' : '#374151',
            marginTop: 5,
            textAlign: 'center',
          }}>Your booking has been confirmed</Text>
        </View>

        {/* Receipt Card */}
        <View style={{
          backgroundColor: colors.card,
          borderRadius: 15,
          padding: 25,
          marginBottom: 20,
          shadowColor: '#000',
          shadowOffset: { width: 0, height: 2 },
          shadowOpacity: 0.1,
          shadowRadius: 3.84,
          elevation: 5,
        }}>
          {/* Receipt Header */}
          <View style={{ alignItems: 'center', marginBottom: 20, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{
              fontSize: 22,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 5,
            }}>BOOKING RECEIPT</Text>
            <Text style={{
              fontSize: 14,
              color: colors.textSecondary,
            }}>{receiptDetails.bookingDate}</Text>
          </View>

          {/* Transaction IDs */}
          <View style={{ marginBottom: 20 }}>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Booking ID:</Text>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: colors.text }}>
                {receiptDetails.bookingId}
              </Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Transaction ID:</Text>
              <Text style={{ fontSize: 14, fontWeight: 'bold', color: colors.text }}>
                {receiptDetails.transactionId}
              </Text>
            </View>
          </View>

          {/* Customer Details */}
          <View style={{ marginBottom: 20, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 10,
            }}>Customer Details</Text>
            <Text style={{ fontSize: 14, color: colors.text, marginBottom: 4 }}>
              {receiptDetails.userName}
            </Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary, marginBottom: 4 }}>
              {receiptDetails.userEmail}
            </Text>
            <Text style={{ fontSize: 14, color: colors.textSecondary }}>
              {receiptDetails.userPhone}
            </Text>
          </View>

          {/* Event Details */}
          <View style={{ marginBottom: 20, paddingBottom: 20, borderBottomWidth: 1, borderBottomColor: colors.border }}>
            <Text style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 10,
            }}>Event Details</Text>
            <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text, marginBottom: 8 }}>
              {receiptDetails.eventName}
            </Text>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Date:</Text>
              <Text style={{ fontSize: 14, color: colors.text }}>{receiptDetails.eventDate}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Time:</Text>
              <Text style={{ fontSize: 14, color: colors.text }}>{receiptDetails.eventTime}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Venue:</Text>
              <Text style={{ fontSize: 14, color: colors.text, flex: 1, textAlign: 'right' }}>
                {receiptDetails.eventLocation}
              </Text>
            </View>
          </View>

          {/* Payment Details */}
          <View style={{ marginBottom: 20 }}>
            <Text style={{
              fontSize: 16,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 10,
            }}>Payment Details</Text>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Number of Seats:</Text>
              <Text style={{ fontSize: 14, color: colors.text }}>{receiptDetails.seats}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Price per Seat:</Text>
              <Text style={{ fontSize: 14, color: colors.text }}>₹{receiptDetails.pricePerSeat}</Text>
            </View>
            <View style={styles.receiptRow}>
              <Text style={{ fontSize: 14, color: colors.textSecondary }}>Payment Method:</Text>
              <Text style={{ fontSize: 14, color: colors.text }}>{receiptDetails.paymentMethod}</Text>
            </View>
          </View>

          {/* Total Amount */}
          <View style={{
            backgroundColor: colors.isDark ? '#1E3A8A' : '#DBEAFE',
            borderRadius: 12,
            padding: 15,
            marginBottom: 10,
          }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
              <Text style={{
                fontSize: 18,
                fontWeight: 'bold',
                color: colors.text,
              }}>Total Amount Paid</Text>
              <Text style={{
                fontSize: 24,
                fontWeight: 'bold',
                color: colors.isDark ? '#60A5FA' : '#1E3A8A',
              }}>₹{receiptDetails.totalAmount}</Text>
            </View>
          </View>

          {/* Footer Note */}
          <Text style={{
            fontSize: 12,
            color: colors.textSecondary,
            textAlign: 'center',
            marginTop: 15,
            fontStyle: 'italic',
          }}>
            Please show this receipt at the venue entrance
          </Text>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          style={{
            backgroundColor: colors.primary,
            borderRadius: 12,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 15,
          }}
          onPress={handleDownload}
        >
          <Ionicons name="download" size={24} color="white" />
          <Text style={{
            color: 'white',
            fontSize: 18,
            fontWeight: 'bold',
            marginLeft: 10,
          }}>Download Receipt</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={{
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 16,
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 30,
            borderWidth: 2,
            borderColor: colors.primary,
          }}
          onPress={() => navigation.navigate('UserTabs', { screen: 'Bookings' })}
        >
          <Ionicons name="list" size={24} color={colors.primary} />
          <Text style={{
            color: colors.primary,
            fontSize: 18,
            fontWeight: 'bold',
            marginLeft: 10,
          }}>View My Bookings</Text>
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
  receiptRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
});

export default BillingReceipt;
