import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '../context/ThemeContext';

const About = ({ navigation }) => {
  const { colors } = useTheme();
  
  const renderFeature = (icon, title, description) => (
    <View style={styles.featureItem}>
      <View style={styles.featureIcon}>
        <Ionicons name={icon} size={24} color="#10B981" />
      </View>
      <View style={styles.featureContent}>
        <Text style={{
          fontSize: 16,
          fontWeight: '600',
          color: colors.text,
          marginBottom: 2,
        }}>{title}</Text>
        <Text style={{
          fontSize: 14,
          color: colors.textSecondary,
        }}>{description}</Text>
      </View>
    </View>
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
        }}>About</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView style={styles.content}>
        {/* App Info */}
        <View style={{
          alignItems: 'center',
          paddingVertical: 40,
          backgroundColor: colors.card,
        }}>
          <View style={styles.logoCircle}>
            <Ionicons name="calendar" size={60} color="white" />
          </View>
          <Text style={{
            fontSize: 24,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 5,
          }}>Event Management</Text>
          <Text style={{
            fontSize: 16,
            color: colors.textSecondary,
          }}>Version 1.0.0</Text>
        </View>

        {/* Description */}
        <View style={styles.section}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>About the App</Text>
          <Text style={{
            fontSize: 16,
            color: colors.textSecondary,
            lineHeight: 24,
          }}>
            Event Management is your one-stop solution for discovering, booking, and managing events. 
            Whether you're looking for conferences, workshops, concerts, or social gatherings, 
            we make it easy to find and attend the events that matter to you.
          </Text>
        </View>

        {/* Features */}
        <View style={styles.section}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Key Features</Text>
          {renderFeature('search', 'Browse Events', 'Discover a wide variety of events')}
          {renderFeature('ticket', 'Easy Booking', 'Book tickets in just a few taps')}
          {renderFeature('card', 'Secure Payments', 'Multiple payment options with encryption')}
          {renderFeature('notifications', 'Real-time Updates', 'Get notified about your bookings')}
          {renderFeature('analytics', 'Admin Dashboard', 'Manage events and track revenue')}
        </View>

        {/* Company Info */}
        <View style={styles.section}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Contact Information</Text>
          <View style={styles.infoRow}>
            <Ionicons name="mail" size={20} color={colors.textSecondary} />
            <Text style={{
              fontSize: 16,
              color: colors.text,
              marginLeft: 12,
            }}>support@eventmanagement.com</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="call" size={20} color={colors.textSecondary} />
            <Text style={{
              fontSize: 16,
              color: colors.text,
              marginLeft: 12,
            }}>+91 123 456 7890</Text>
          </View>
          <View style={styles.infoRow}>
            <Ionicons name="globe" size={20} color={colors.textSecondary} />
            <Text style={{
              fontSize: 16,
              color: colors.text,
              marginLeft: 12,
            }}>www.eventmanagement.com</Text>
          </View>
        </View>

        {/* Legal */}
        <View style={styles.section}>
          <Text style={{
            fontSize: 18,
            fontWeight: 'bold',
            color: colors.text,
            marginBottom: 15,
          }}>Legal</Text>
          <TouchableOpacity style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}>
            <Text style={{
              fontSize: 16,
              color: colors.text,
            }}>Terms of Service</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}>
            <Text style={{
              fontSize: 16,
              color: colors.text,
            }}>Privacy Policy</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
          <TouchableOpacity style={{
            flexDirection: 'row',
            justifyContent: 'space-between',
            alignItems: 'center',
            paddingVertical: 12,
            borderBottomWidth: 1,
            borderBottomColor: colors.border,
          }}>
            <Text style={{
              fontSize: 16,
              color: colors.text,
            }}>Refund Policy</Text>
            <Ionicons name="chevron-forward" size={20} color={colors.textSecondary} />
          </TouchableOpacity>
        </View>

        {/* Credits */}
        <View style={styles.footer}>
          <Text style={{
            fontSize: 14,
            color: colors.textSecondary,
            marginBottom: 5,
          }}>Made with ❤️ by Event Management Team</Text>
          <Text style={{
            fontSize: 12,
            color: colors.textSecondary,
          }}>© 2025 Event Management. All rights reserved.</Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  logoCircle: {
    width: 120,
    height: 120,
    borderRadius: 60,
    backgroundColor: '#1E3A8A',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 20,
  },
  section: {
    padding: 20,
    marginTop: 10,
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 15,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 15,
  },
  featureContent: {
    flex: 1,
  },
  infoRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 12,
  },
  footer: {
    alignItems: 'center',
    padding: 30,
  },
});

export default About;
