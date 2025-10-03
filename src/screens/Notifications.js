import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  SafeAreaView,
  Modal,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const Notifications = ({ navigation }) => {
  const { colors } = useTheme();
  const [notifications, setNotifications] = useState([]);
  const [selectedNotification, setSelectedNotification] = useState(null);
  const [showDetailsModal, setShowDetailsModal] = useState(false);

  useEffect(() => {
    loadNotifications();
  }, []);

  // Reload notifications when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadNotifications();
    }, [])
  );

  const loadNotifications = async () => {
    try {
      const notificationsData = await AsyncStorage.getItem('notifications');
      if (notificationsData) {
        const allNotifications = JSON.parse(notificationsData);
        // Sort by timestamp (newest first)
        const sortedNotifications = allNotifications.sort((a, b) => {
          return new Date(b.timestamp) - new Date(a.timestamp);
        });
        setNotifications(sortedNotifications);
      }
    } catch (error) {
      console.error('Error loading notifications:', error);
    }
  };

  const markAsRead = async (notificationId) => {
    try {
      const notificationsData = await AsyncStorage.getItem('notifications');
      if (notificationsData) {
        const allNotifications = JSON.parse(notificationsData);
        const updatedNotifications = allNotifications.map(notif => 
          notif.id === notificationId ? { ...notif, read: true } : notif
        );
        await AsyncStorage.setItem('notifications', JSON.stringify(updatedNotifications));
        setNotifications(updatedNotifications.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp)));
      }
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const clearAll = async () => {
    const confirmed = window.confirm('Are you sure you want to clear all notifications?');
    if (confirmed) {
      try {
        await AsyncStorage.setItem('notifications', JSON.stringify([]));
        setNotifications([]);
      } catch (error) {
        console.error('Error clearing notifications:', error);
      }
    }
  };

  const formatTimestamp = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins}m ago`;
    if (diffHours < 24) return `${diffHours}h ago`;
    if (diffDays < 7) return `${diffDays}d ago`;
    return date.toLocaleDateString();
  };

  const handleNotificationPress = (item) => {
    markAsRead(item.id);
    setSelectedNotification(item);
    setShowDetailsModal(true);
  };

  const renderNotification = ({ item }) => (
    <TouchableOpacity 
      style={[styles.notificationCard, !item.read && styles.unreadCard]}
      onPress={() => handleNotificationPress(item)}
    >
      <View style={styles.notificationIcon}>
        <Ionicons 
          name={item.type === 'new_booking' ? 'ticket' : 'notifications'} 
          size={24} 
          color="#10B981" 
        />
      </View>
      <View style={styles.notificationContent}>
        <Text style={styles.notificationTitle}>{item.title}</Text>
        <Text style={styles.notificationMessage}>{item.message}</Text>
        <Text style={styles.notificationTime}>{formatTimestamp(item.timestamp)}</Text>
      </View>
      {!item.read && <View style={styles.unreadDot} />}
    </TouchableOpacity>
  );

  const getUnreadCount = () => {
    return notifications.filter(n => !n.read).length;
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      alignItems: 'center',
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
    unreadCount: {
      fontSize: 14,
      color: colors.primary,
      marginTop: 2,
    },
    clearButton: {
      fontSize: 14,
      color: colors.danger,
      fontWeight: '600',
    },
    listContainer: {
      padding: 20,
    },
    notificationCard: {
      backgroundColor: colors.card,
      borderRadius: 15,
      padding: 15,
      marginBottom: 10,
      flexDirection: 'row',
      alignItems: 'flex-start',
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    unreadCard: {
      backgroundColor: colors.iconBg,
      borderLeftWidth: 4,
      borderLeftColor: colors.primary,
    },
    notificationIcon: {
      width: 40,
      height: 40,
      borderRadius: 10,
      backgroundColor: colors.iconBg,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
    },
    notificationContent: {
      flex: 1,
    },
    notificationTitle: {
      fontSize: 16,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 4,
    },
    notificationMessage: {
      fontSize: 14,
      color: colors.textSecondary,
      lineHeight: 20,
      marginBottom: 4,
    },
    notificationTime: {
      fontSize: 12,
      color: colors.textSecondary,
    },
    unreadDot: {
      width: 10,
      height: 10,
      borderRadius: 5,
      backgroundColor: colors.primary,
      marginLeft: 10,
    },
    emptyState: {
      flex: 1,
      justifyContent: 'center',
      alignItems: 'center',
      paddingHorizontal: 40,
    },
    emptyText: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.textSecondary,
      marginTop: 20,
    },
    emptySubtext: {
      fontSize: 16,
      color: colors.textSecondary,
      marginTop: 8,
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>Notifications</Text>
          {getUnreadCount() > 0 && (
            <Text style={styles.unreadCount}>{getUnreadCount()} unread</Text>
          )}
        </View>
        {notifications.length > 0 && (
          <TouchableOpacity onPress={clearAll}>
            <Text style={styles.clearButton}>Clear All</Text>
          </TouchableOpacity>
        )}
      </View>

      {notifications.length === 0 ? (
        <View style={styles.emptyState}>
          <Ionicons name="notifications-off" size={80} color={colors.textSecondary} />
          <Text style={styles.emptyText}>No notifications yet</Text>
          <Text style={styles.emptySubtext}>You'll see booking updates here</Text>
        </View>
      ) : (
        <FlatList
          data={notifications}
          renderItem={renderNotification}
          keyExtractor={(item) => item.id.toString()}
          showsVerticalScrollIndicator={false}
          contentContainerStyle={styles.listContainer}
        />
      )}

      {/* Booking Details Modal */}
      <Modal
        visible={showDetailsModal}
        transparent
        animationType="slide"
        onRequestClose={() => setShowDetailsModal(false)}
      >
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <View style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 25,
            width: '90%',
            maxHeight: '80%',
          }}>
            <View style={{
              flexDirection: 'row',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: 20,
            }}>
              <Text style={{
                fontSize: 22,
                fontWeight: 'bold',
                color: colors.text,
              }}>Booking Details</Text>
              <TouchableOpacity onPress={() => setShowDetailsModal(false)}>
                <Ionicons name="close-circle" size={28} color={colors.textSecondary} />
              </TouchableOpacity>
            </View>

            <ScrollView showsVerticalScrollIndicator={false}>
              {selectedNotification && (
                <View>
                  {/* Event Information */}
                  <View style={{ marginBottom: 20 }}>
                    <Text style={{
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: colors.primary,
                      marginBottom: 10,
                    }}>📅 Event Information</Text>
                    
                    <View style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>Event Name:</Text>
                      <Text style={{ fontSize: 15, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.eventTitle}
                      </Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Date:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.eventDate}
                      </Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Time:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.eventTime}
                      </Text>
                    </View>
                  </View>

                  {/* Customer Information */}
                  <View style={{ marginBottom: 20 }}>
                    <Text style={{
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: colors.primary,
                      marginBottom: 10,
                    }}>👤 Customer Information</Text>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Name:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.userName}
                      </Text>
                    </View>
                    
                    <View style={{ marginBottom: 10 }}>
                      <Text style={{ fontSize: 13, color: colors.textSecondary, marginBottom: 4 }}>Email:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.userEmail}
                      </Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Phone:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.userPhone}
                      </Text>
                    </View>
                  </View>

                  {/* Booking Information */}
                  <View style={{ marginBottom: 20 }}>
                    <Text style={{
                      fontSize: 16,
                      fontWeight: 'bold',
                      color: colors.primary,
                      marginBottom: 10,
                    }}>🎫 Booking Information</Text>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Booking ID:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.bookingId}
                      </Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Transaction ID:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.transactionId}
                      </Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Seats Booked:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.seats}
                      </Text>
                    </View>
                    
                    <View style={styles.detailRow}>
                      <Text style={{ fontSize: 14, color: colors.textSecondary }}>Payment Method:</Text>
                      <Text style={{ fontSize: 14, fontWeight: '600', color: colors.text }}>
                        {selectedNotification.paymentMethod?.toUpperCase()}
                      </Text>
                    </View>
                  </View>

                  {/* Revenue */}
                  <View style={{
                    backgroundColor: colors.isDark ? '#065F46' : '#D1FAE5',
                    borderRadius: 12,
                    padding: 15,
                    alignItems: 'center',
                  }}>
                    <Text style={{
                      fontSize: 14,
                      color: colors.isDark ? '#D1FAE5' : '#374151',
                      marginBottom: 5,
                    }}>Total Revenue</Text>
                    <Text style={{
                      fontSize: 28,
                      fontWeight: 'bold',
                      color: colors.isDark ? '#D1FAE5' : '#10B981',
                    }}>₹{selectedNotification.revenue}</Text>
                  </View>

                  {/* Timestamp */}
                  <Text style={{
                    fontSize: 12,
                    color: colors.textSecondary,
                    textAlign: 'center',
                    marginTop: 15,
                  }}>
                    Booked on {new Date(selectedNotification.timestamp).toLocaleString('en-IN')}
                  </Text>
                </View>
              )}
            </ScrollView>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

export default Notifications;
