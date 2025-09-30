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

const EventDetails = ({ navigation }) => {
  const [events, setEvents] = useState([]);
  const [user, setUser] = useState(null);

  useEffect(() => {
    loadUserData();
    loadEvents();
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

  const loadEvents = async () => {
    try {
      const eventsData = await AsyncStorage.getItem('events');
      if (eventsData) {
        setEvents(JSON.parse(eventsData));
      } else {
        // Initialize with sample events if none exist
        const sampleEvents = [
          {
            id: 1,
            title: 'Tech Conference 2024',
            description: 'Annual technology conference featuring latest innovations',
            date: '2024-02-15',
            time: '09:00 AM',
            location: 'Convention Center',
            price: 1500,
            totalSeats: 100,
            availableSeats: 75,
            category: 'Technology',
            image: 'https://via.placeholder.com/300x200',
          },
          {
            id: 2,
            title: 'Music Festival',
            description: 'Live music performances from top artists',
            date: '2024-02-20',
            time: '06:00 PM',
            location: 'Central Park',
            price: 800,
            totalSeats: 200,
            availableSeats: 120,
            category: 'Music',
            image: 'https://via.placeholder.com/300x200',
          },
          {
            id: 3,
            title: 'Business Workshop',
            description: 'Learn essential business skills and networking',
            date: '2024-02-25',
            time: '10:00 AM',
            location: 'Business Center',
            price: 500,
            totalSeats: 50,
            availableSeats: 30,
            category: 'Business',
            image: 'https://via.placeholder.com/300x200',
          },
        ];
        await AsyncStorage.setItem('events', JSON.stringify(sampleEvents));
        setEvents(sampleEvents);
      }
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const handleEventPress = (event) => {
    if (user?.role === 'admin') {
      navigation.navigate('EditEvent', { event });
    } else {
      navigation.navigate('BookEvent', { event });
    }
  };

  const renderEventCard = ({ item }) => (
    <TouchableOpacity 
      style={styles.eventCard}
      onPress={() => handleEventPress(item)}
    >
      <View style={styles.eventHeader}>
        <View style={styles.eventIcon}>
          <Ionicons name="calendar" size={24} color="#10B981" />
        </View>
        <View style={styles.eventInfo}>
          <Text style={styles.eventTitle}>{item.title}</Text>
          <Text style={styles.eventDate}>{item.date} at {item.time}</Text>
          <Text style={styles.eventLocation}>{item.location}</Text>
        </View>
        <View style={styles.eventPrice}>
          <Text style={styles.eventPriceText}>₹{item.price}</Text>
        </View>
      </View>
      
      <Text style={styles.eventDescription}>{item.description}</Text>
      
      <View style={styles.eventFooter}>
        <View style={styles.seatInfo}>
          <Ionicons name="people" size={16} color="#6B7280" />
          <Text style={styles.seatText}>{item.availableSeats} seats available</Text>
        </View>
        <View style={styles.categoryTag}>
          <Text style={styles.categoryText}>{item.category}</Text>
        </View>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Events</Text>
        {user?.role === 'admin' && (
          <TouchableOpacity 
            style={styles.addButton}
            onPress={() => navigation.navigate('AddEvent')}
          >
            <Ionicons name="add" size={24} color="white" />
          </TouchableOpacity>
        )}
      </View>

      <FlatList
        data={events}
        renderItem={renderEventCard}
        keyExtractor={(item) => item.id.toString()}
        showsVerticalScrollIndicator={false}
        contentContainerStyle={styles.listContainer}
      />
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
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1F2937',
  },
  addButton: {
    backgroundColor: '#10B981',
    width: 40,
    height: 40,
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  listContainer: {
    padding: 20,
  },
  eventCard: {
    backgroundColor: 'white',
    borderRadius: 15,
    padding: 20,
    marginBottom: 15,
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
    marginBottom: 10,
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
  eventTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1F2937',
    marginBottom: 4,
  },
  eventDate: {
    fontSize: 14,
    color: '#6B7280',
    marginBottom: 2,
  },
  eventLocation: {
    fontSize: 14,
    color: '#6B7280',
  },
  eventPrice: {
    alignItems: 'flex-end',
  },
  eventPriceText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#10B981',
  },
  eventDescription: {
    fontSize: 14,
    color: '#374151',
    lineHeight: 20,
    marginBottom: 15,
  },
  eventFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  seatInfo: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  seatText: {
    fontSize: 14,
    color: '#6B7280',
    marginLeft: 5,
  },
  categoryTag: {
    backgroundColor: '#E0E7FF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
  },
  categoryText: {
    fontSize: 12,
    color: '#3B82F6',
    fontWeight: '600',
  },
});

export default EventDetails;
