import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  SafeAreaView,
  FlatList,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const UserDashboard = ({ navigation }) => {
  const { colors } = useTheme();
  const [events, setEvents] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
  }, []);

  useEffect(() => {
    if (user) {
      loadEvents();
      loadBookings();
    }
  }, [user]);

  // Reload data when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      if (user) {
        loadEvents();
        loadBookings();
      }
    }, [user])
  );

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
      console.log('UserDashboard - Loading events...');
      const eventsData = await AsyncStorage.getItem('events');
      if (eventsData) {
        const parsedEvents = JSON.parse(eventsData);
        console.log('UserDashboard - Events loaded:', parsedEvents.length);
        setEvents(parsedEvents);
      }
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const loadBookings = async () => {
    try {
      console.log('UserDashboard - Loading bookings for user:', user?.id);
      const bookingsData = await AsyncStorage.getItem('bookings');
      
      if (bookingsData) {
        const allBookings = JSON.parse(bookingsData);
        console.log('UserDashboard - All bookings:', allBookings.length);
        
        const userBookings = allBookings.filter(booking => booking.userId === user?.id);
        console.log('UserDashboard - User bookings found:', userBookings.length);
        
        setBookings(userBookings);
      } else {
        console.log('UserDashboard - No bookings data found');
        setBookings([]);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const getTotalBookings = () => {
    return bookings.length;
  };

  const getUpcomingEvents = () => {
    const today = new Date();
    return events.filter(event => new Date(event.date) >= today).slice(0, 3);
  };

  const renderEventCard = ({ item }) => (
    <TouchableOpacity 
      style={{
        backgroundColor: colors.card,
        borderRadius: 15,
        padding: 15,
        marginBottom: 10,
        flexDirection: 'row',
        alignItems: 'center',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 1 },
        shadowOpacity: 0.05,
        shadowRadius: 2,
        elevation: 2,
      }}
      onPress={() => navigation.navigate('BookEvent', { event: item })}
    >
      <View style={styles.eventIcon}>
        <Ionicons name="calendar" size={20} color="#10B981" />
      </View>
      <View style={styles.eventInfo}>
        <Text style={{
          fontSize: 16,
          fontWeight: 'bold',
          color: colors.text,
          marginBottom: 4,
        }}>{item.title}</Text>
        <Text style={{
          fontSize: 14,
          color: colors.textSecondary,
          marginBottom: 8,
        }}>{item.date}</Text>
        <View style={styles.eventTag}>
          <Text style={styles.eventTagText}>Available: {item.availableSeats}</Text>
        </View>
      </View>
      <View style={styles.eventPrice}>
        <Text style={styles.eventPriceText}>₹{item.price}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: colors.background }}>
      <LinearGradient
        colors={['#1E3A8A', '#3B82F6']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <View style={styles.headerLeft}>
            <Text style={styles.welcomeText}>Welcome back!</Text>
            <Text style={styles.userName}>{user?.name || 'Demo User'}</Text>
          </View>
          <TouchableOpacity 
            style={styles.logoutButton}
            onPress={async () => {
              try {
                await AsyncStorage.removeItem('user');
                // Reload the app to trigger re-authentication
                window.location.reload();
              } catch (error) {
                console.error('Error logging out:', error);
              }
            }}
          >
            <Ionicons name="log-out" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content}>
        {/* Current Bookings Card */}
        <View style={[styles.balanceCard, { backgroundColor: colors.isDark ? '#065F46' : '#D1FAE5' }]}>
          <View style={styles.balanceHeader}>
            <Text style={{
              fontSize: 16,
              color: colors.isDark ? '#D1FAE5' : '#374151',
              fontWeight: '600',
            }}>Current Bookings</Text>
            <View style={[styles.positiveTag, { backgroundColor: colors.isDark ? '#047857' : '#A7F3D0' }]}>
              <Ionicons name="trending-up" size={16} color="#10B981" />
              <Text style={styles.positiveText}>Active</Text>
            </View>
          </View>
          <Text style={[styles.balanceAmount, { color: colors.isDark ? '#D1FAE5' : '#10B981' }]}>{getTotalBookings()}</Text>
          <Text style={{
            fontSize: 16,
            color: colors.isDark ? '#A7F3D0' : '#6B7280',
          }}>Great job! Keep exploring! 🎉</Text>
        </View>

        {/* Action Buttons */}
        <View style={styles.actionButtons}>
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.isDark ? '#065F46' : '#D1FAE5' }]}
            onPress={() => navigation.navigate('Events')}
          >
            <Ionicons name="add" size={30} color="#10B981" />
            <Text style={{
              fontSize: 14,
              fontWeight: '600',
              color: colors.text,
              marginTop: 10,
            }}>Browse Events</Text>
          </TouchableOpacity>
          
          <TouchableOpacity 
            style={[styles.actionButton, { backgroundColor: colors.isDark ? '#7F1D1D' : '#FEE2E2' }]}
            onPress={() => navigation.navigate('Bookings')}
          >
            <Ionicons name="remove" size={30} color="#EF4444" />
            <Text style={{
              fontSize: 14,
              fontWeight: '600',
              color: colors.text,
              marginTop: 10,
            }}>My Bookings</Text>
          </TouchableOpacity>
        </View>

        {/* Recent Events Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={{
              fontSize: 18,
              fontWeight: 'bold',
              color: colors.text,
            }}>Upcoming Events</Text>
            <TouchableOpacity onPress={() => navigation.navigate('Events')}>
              <Text style={styles.viewAllText}>View All</Text>
            </TouchableOpacity>
          </View>

          <FlatList
            data={getUpcomingEvents()}
            renderItem={renderEventCard}
            keyExtractor={(item) => item.id.toString()}
            showsVerticalScrollIndicator={false}
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  header: {
    height: '25%',
    justifyContent: 'center',
    paddingHorizontal: 20,
  },
  headerContent: {
    marginTop: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerLeft: {
    flex: 1,
  },
  logoutButton: {
    padding: 8,
    borderRadius: 20,
    backgroundColor: 'rgba(255, 255, 255, 0.2)',
  },
  welcomeText: {
    fontSize: 16,
    color: 'white',
    marginBottom: 5,
  },
  userName: {
    fontSize: 28,
    fontWeight: 'bold',
    color: 'white',
  },
  content: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  balanceCard: {
    backgroundColor: '#D1FAE5',
    borderRadius: 20,
    padding: 25,
    marginTop: -20,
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
  balanceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  positiveTag: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#A7F3D0',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
  },
  positiveText: {
    color: '#10B981',
    fontSize: 12,
    fontWeight: '600',
    marginLeft: 4,
  },
  balanceAmount: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#10B981',
    marginBottom: 10,
  },
  actionButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 30,
  },
  actionButton: {
    borderRadius: 15,
    padding: 20,
    alignItems: 'center',
    flex: 1,
    marginHorizontal: 5,
  },
  section: {
    marginBottom: 20,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 15,
  },
  viewAllText: {
    fontSize: 14,
    color: '#3B82F6',
    fontWeight: '600',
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
  eventInfo: {
    flex: 1,
  },
  eventTag: {
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  eventTagText: {
    fontSize: 12,
    color: '#10B981',
    fontWeight: '600',
  },
  eventPrice: {
    alignItems: 'flex-end',
  },
  eventPriceText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#10B981',
  },
});

export default UserDashboard;
