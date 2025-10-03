import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  Linking,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const HelpSupport = ({ navigation }) => {
  const { colors } = useTheme();
  const handleEmailSupport = () => {
    Linking.openURL('mailto:support@eventmanagement.com?subject=Support Request');
  };

  const handleCallSupport = () => {
    Linking.openURL('tel:+911234567890');
  };

  const renderFAQItem = (question, answer) => (
    <View style={{
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 15,
      marginBottom: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    }}>
      <Text style={{
        fontSize: 16,
        fontWeight: '600',
        color: colors.text,
        marginBottom: 8,
      }}>{question}</Text>
      <Text style={{
        fontSize: 14,
        color: colors.textSecondary,
        lineHeight: 20,
      }}>{answer}</Text>
    </View>
  );

  const renderContactOption = (icon, title, subtitle, onPress, color) => (
    <TouchableOpacity style={{
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 15,
      marginBottom: 10,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    }} onPress={onPress}>
      <View style={[styles.contactIcon, { backgroundColor: color + '20' }]}>
        <Ionicons name={icon} size={24} color={color} />
      </View>
      <View style={styles.contactInfo}>
        <Text style={{
          fontSize: 16,
          fontWeight: '600',
          color: colors.text,
          marginBottom: 2,
        }}>{title}</Text>
        <Text style={{
          fontSize: 14,
          color: colors.textSecondary,
        }}>{subtitle}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
    </TouchableOpacity>
  );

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
        }}>Help & Support</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* Contact Options */}
        <View style={styles.section}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Contact Us</Text>
          {renderContactOption(
            'mail',
            'Email Support',
            'support@eventmanagement.com',
            handleEmailSupport,
            '#3B82F6'
          )}
          {renderContactOption(
            'call',
            'Phone Support',
            '+91 123 456 7890',
            handleCallSupport,
            '#10B981'
          )}
          {renderContactOption(
            'chatbubbles',
            'Live Chat',
            'Available 24/7',
            () => alert('Live chat feature coming soon!'),
            '#F59E0B'
          )}
        </View>

        {/* FAQ Section */}
        <View style={styles.section}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Frequently Asked Questions</Text>
          
          {renderFAQItem(
            'How do I book an event?',
            'Browse available events, select the event you want to attend, choose the number of seats, and proceed to payment. Once payment is completed, your booking will be confirmed.'
          )}
          
          {renderFAQItem(
            'Can I cancel my booking?',
            'Yes, you can cancel your booking from the "My Bookings" section. Please note that cancellation policies may apply depending on the event.'
          )}
          
          {renderFAQItem(
            'What payment methods are accepted?',
            'We accept Credit/Debit Cards, UPI, and various digital wallets. All payments are secure and encrypted.'
          )}
          
          {renderFAQItem(
            'How do I get my event tickets?',
            'After successful payment, your tickets will be available in the "My Bookings" section. You can view and download them anytime.'
          )}
          
          {renderFAQItem(
            'What if I face payment issues?',
            'If you encounter any payment issues, please contact our support team immediately. We\'ll help resolve the issue and ensure your booking is confirmed.'
          )}
          
          {renderFAQItem(
            'How do I create an event (Admin)?',
            'As an admin, navigate to the Dashboard and click "Add Event". Fill in all the event details including title, description, date, time, location, price, and seats. Your event will be live immediately after creation.'
          )}
        </View>

        {/* Quick Tips */}
        <View style={styles.section}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Quick Tips</Text>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 15,
            marginBottom: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 2,
          }}>
            <Ionicons name="bulb" size={24} color="#F59E0B" />
            <Text style={{
              flex: 1,
              fontSize: 14,
              color: colors.text,
              marginLeft: 12,
              lineHeight: 20,
            }}>
              Book early to get the best seats for popular events!
            </Text>
          </View>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 15,
            marginBottom: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 2,
          }}>
            <Ionicons name="shield-checkmark" size={24} color="#10B981" />
            <Text style={{
              flex: 1,
              fontSize: 14,
              color: colors.text,
              marginLeft: 12,
              lineHeight: 20,
            }}>
              All payments are 100% secure and encrypted.
            </Text>
          </View>
          <View style={{
            flexDirection: 'row',
            alignItems: 'center',
            backgroundColor: colors.card,
            borderRadius: 12,
            padding: 15,
            marginBottom: 10,
            shadowColor: '#000',
            shadowOffset: { width: 0, height: 1 },
            shadowOpacity: 0.05,
            shadowRadius: 2,
            elevation: 2,
          }}>
            <Ionicons name="notifications" size={24} color="#3B82F6" />
            <Text style={{
              flex: 1,
              fontSize: 14,
              color: colors.text,
              marginLeft: 12,
              lineHeight: 20,
            }}>
              Enable notifications to get updates about your bookings.
            </Text>
          </View>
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
  section: {
    marginBottom: 30,
  },
  contactIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  contactInfo: {
    flex: 1,
  },
});

export default HelpSupport;
