import React, { useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

// Helper function to format military time (HH:MM) to display time (h:mm AM/PM)
const formatMilitaryToDisplayTime = (militaryTime) => {
  if (!militaryTime) return 'Select Time';
  // Check if it's already in display format (e.g., '7:00 AM') from initial state setup
  if (militaryTime.includes('AM') || militaryTime.includes('PM')) {
    // If it's in the old, incorrect format, we can't reliably parse it, so return it as is, but it's a risk.
    // Assuming initial data is in 'HH:MM' format as per standard practice, 
    // but if you passed a display label from the previous screen, this handles it.
    return militaryTime; 
  }

  const [hourStr, minuteStr] = militaryTime.split(':');
  const hour = parseInt(hourStr, 10);
  const minute = minuteStr;
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour; 
  const period = hour >= 12 ? 'PM' : 'AM';
  return `${displayHour}:${minute} ${period}`;
};


const EditEvent = ({ navigation, route }) => {
  const { colors } = useTheme();
  const { event } = route.params;

  // Calculate the number of booked seats outside of state
  const bookedSeats = event.totalSeats - event.availableSeats;
  
  const [formData, setFormData] = useState({
    title: event.title,
    description: event.description,
    date: event.date,
    // Store military time if not already the display label
    time: event.time.includes(':') ? event.time : '07:00', // Initialize with HH:MM format
    location: event.location,
    price: event.price.toString(),
    totalSeats: event.totalSeats.toString(),
    category: event.category,
  });
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);

  const handleInputChange = (field, value) => {
    setFormData(prev => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleDateSelect = (selectedDate) => {
    // Ensure selectedDate is treated as a Date object for formatting
    const date = selectedDate instanceof Date ? selectedDate : new Date(selectedDate);
    const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD format
    setFormData(prev => ({
      ...prev,
      date: formattedDate,
    }));
    setShowDatePicker(false);
  };

  // ⭐️ FIX: Handle Time Selection - stores military time (value)
  const handleTimeSelect = (militaryTime) => {
    setFormData(prev => ({
      ...prev,
      time: militaryTime, // Store as 'HH:MM'
    }));
    setShowTimePicker(false);
  };

  const generateTimeSlots = () => {
    const times = [];
    // Generate time slots from 6:00 AM to 10:00 PM (21:30)
    for (let hour = 6; hour < 22; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const militaryTime = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const displayTime = formatMilitaryToDisplayTime(militaryTime);

        times.push({ value: militaryTime, label: displayTime });
      }
    }
    return times;
  };

  const handleSubmit = async () => {
    // Validation
    if (!formData.title || !formData.description || !formData.date || 
        !formData.time || !formData.location || !formData.category) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const priceFloat = parseFloat(formData.price);
    const totalSeatsInt = parseInt(formData.totalSeats);

    // Price check (Allow 0 for free events if that's the logic, 
    // but your original validation was `> 0`. I'm keeping the original logic below.)
    // If you want to allow 0, change `> 0` to `isNaN(priceFloat)`.
    if (isNaN(priceFloat) || priceFloat < 0) { 
      Alert.alert('Error', 'Please enter a valid price (non-negative).');
      return;
    }
    
    // Seats check
    if (isNaN(totalSeatsInt) || totalSeatsInt <= 0) {
      Alert.alert('Error', 'Total seats must be a number greater than 0');
      return;
    }

    // Check if new total seats is less than current bookings
    if (totalSeatsInt < bookedSeats) {
      Alert.alert(
        'Error', 
        `Cannot reduce total seats below ${bookedSeats} (already booked seats).`
      );
      return;
    }

    try {
      // Get existing events
      const existingEvents = await AsyncStorage.getItem('events');
      const events = existingEvents ? JSON.parse(existingEvents) : [];
      
      // Find and update the event
      const eventIndex = events.findIndex(e => e.id === event.id);
      if (eventIndex !== -1) {
        // Calculate new available seats: new total seats minus the fixed number of already booked seats
        const newAvailableSeats = totalSeatsInt - bookedSeats;

        const updatedEvent = {
          ...events[eventIndex],
          title: formData.title,
          description: formData.description,
          date: formData.date,
          time: formData.time, // Stored as 'HH:MM'
          location: formData.location,
          price: priceFloat,
          totalSeats: totalSeatsInt,
          availableSeats: newAvailableSeats, // Recalculated based on new totalSeats
          category: formData.category,
          updatedAt: new Date().toISOString(),
        };

        events[eventIndex] = updatedEvent;
        await AsyncStorage.setItem('events', JSON.stringify(events));

        console.log('Event updated successfully:', updatedEvent);
        // Navigate directly to Events page
        navigation.navigate('Events');
      } else {
        console.error('Event not found in storage.');
        navigation.goBack();
      }
    } catch (error) {
      console.error('Error updating event:', error);
      Alert.alert('Error', 'Failed to update event');
    }
  };

  const handleDelete = async () => {
    // Confirm deletion with native confirm (works on web)
    const confirmed = window.confirm('Are you sure you want to delete this event? This action cannot be undone.');
    
    if (confirmed) {
      try {
        const existingEvents = await AsyncStorage.getItem('events');
        const events = existingEvents ? JSON.parse(existingEvents) : [];
        
        // Filter out the event to be deleted
        const updatedEvents = events.filter(e => e.id !== event.id);
        await AsyncStorage.setItem('events', JSON.stringify(updatedEvents));
        
        console.log('Event deleted successfully');
        // Navigate directly to Events page
        navigation.navigate('Events');
      } catch (error) {
        console.error('Error deleting event:', error);
        Alert.alert('Error', 'Failed to delete event');
      }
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
        }}>Edit Event</Text>
        <TouchableOpacity onPress={handleDelete}>
          <Ionicons name="trash" size={24} color="#EF4444" />
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView 
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
            {/* ... (Input Groups for Title, Description, Location, Category are unchanged) ... */}
            <View style={styles.inputGroup}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Event Title</Text>
              <TextInput
                style={{
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 15,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="Enter event title"
                placeholderTextColor={colors.textSecondary}
                value={formData.title}
                onChangeText={(value) => handleInputChange('title', value)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Description</Text>
              <TextInput
                style={[{
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 15,
                  fontSize: 16,
                  color: colors.text,
                }, styles.textArea]}
                placeholder="Enter event description"
                placeholderTextColor={colors.textSecondary}
                value={formData.description}
                onChangeText={(value) => handleInputChange('description', value)}
                multiline
                numberOfLines={4}
              />
            </View>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 8,
                }}>Date</Text>
                <TouchableOpacity 
                  style={{
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 15,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                  onPress={() => setShowDatePicker(true)}
                >
                  <Text style={{
                    fontSize: 16,
                    color: formData.date ? colors.text : colors.textSecondary,
                  }}>
                    {formData.date || 'Select Date'}
                  </Text>
                  <Ionicons name="calendar" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 8,
                }}>Time</Text>
                <TouchableOpacity 
                  style={{
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 15,
                    flexDirection: 'row',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                  }}
                  onPress={() => setShowTimePicker(true)}
                >
                  <Text style={{
                    fontSize: 16,
                    color: formData.time ? colors.text : colors.textSecondary,
                  }}>
                    {/* Display the user-friendly format */}
                    {formatMilitaryToDisplayTime(formData.time)}
                  </Text>
                  <Ionicons name="time" size={20} color={colors.textSecondary} />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Location</Text>
              <TextInput
                style={{
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 15,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="Enter event location"
                placeholderTextColor={colors.textSecondary}
                value={formData.location}
                onChangeText={(value) => handleInputChange('location', value)}
              />
            </View>
            
            <Text style={{ fontSize: 14, color: '#F59E0B', marginBottom: 15, fontWeight: '500' }}>
                Currently {bookedSeats} seats are booked and cannot be reduced below this number.
            </Text>

            <View style={styles.row}>
              <View style={[styles.inputGroup, { flex: 1, marginRight: 10 }]}>
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 8,
                }}>Price (₹)</Text>
                <TextInput
                  style={{
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 15,
                    fontSize: 16,
                    color: colors.text,
                  }}
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  value={formData.price}
                  onChangeText={(value) => handleInputChange('price', value.replace(/[^0-9.]/g, ''))}
                  keyboardType="numeric"
                />
              </View>
              <View style={[styles.inputGroup, { flex: 1, marginLeft: 10 }]}>
                <Text style={{
                  fontSize: 16,
                  fontWeight: '600',
                  color: colors.text,
                  marginBottom: 8,
                }}>Total Seats</Text>
                <TextInput
                  style={{
                    backgroundColor: colors.card,
                    borderWidth: 1,
                    borderColor: colors.border,
                    borderRadius: 12,
                    padding: 15,
                    fontSize: 16,
                    color: colors.text,
                  }}
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  value={formData.totalSeats}
                  onChangeText={(value) => handleInputChange('totalSeats', value.replace(/[^0-9]/g, ''))}
                  keyboardType="numeric"
                />
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={{
                fontSize: 16,
                fontWeight: '600',
                color: colors.text,
                marginBottom: 8,
              }}>Category</Text>
              <TextInput
                style={{
                  backgroundColor: colors.card,
                  borderWidth: 1,
                  borderColor: colors.border,
                  borderRadius: 12,
                  padding: 15,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="Enter event category"
                placeholderTextColor={colors.textSecondary}
                value={formData.category}
                onChangeText={(value) => handleInputChange('category', value)}
              />
            </View>

            <TouchableOpacity style={{
              backgroundColor: colors.primary,
              borderRadius: 12,
              padding: 15,
              alignItems: 'center',
              marginTop: 20,
            }} onPress={handleSubmit}>
              <Text style={{
                color: 'white',
                fontSize: 18,
                fontWeight: 'bold',
              }}>Update Event</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Picker Modal */}
      <Modal visible={showDatePicker} transparent={true} animationType="slide">
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <View style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 20,
            width: '90%',
            maxHeight: '80%',
            justifyContent: 'flex-start',
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: colors.text,
              textAlign: 'center',
              marginBottom: 20,
            }}>Select Date</Text>
            <ScrollView style={styles.dateList}>
              {Array.from({ length: 365 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() + i);
                const dateString = date.toISOString().split('T')[0];
                const displayDate = date.toLocaleDateString('en-US', {
                  weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
                });
                return (
                  <TouchableOpacity
                    key={dateString}
                    style={{
                      padding: 15,
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    }}
                    onPress={() => handleDateSelect(date)}
                  >
                    <Text style={{
                      fontSize: 16,
                      color: colors.text,
                    }}>{displayDate}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
            <TouchableOpacity style={{
              backgroundColor: '#EF4444',
              borderRadius: 12,
              padding: 15,
              alignItems: 'center',
              marginTop: 20,
            }} onPress={() => setShowDatePicker(false)}>
              <Text style={{
                color: 'white',
                fontSize: 16,
                fontWeight: 'bold',
              }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal visible={showTimePicker} transparent={true} animationType="slide">
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'center',
          alignItems: 'center',
        }}>
          <View style={{
            backgroundColor: colors.card,
            borderRadius: 20,
            padding: 20,
            width: '90%',
            maxHeight: '80%',
            justifyContent: 'flex-start',
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: colors.text,
              textAlign: 'center',
              marginBottom: 20,
            }}>Select Time</Text>
            <ScrollView style={styles.timeList}>
              {generateTimeSlots().map((timeSlot) => (
                <TouchableOpacity
                  key={timeSlot.value}
                  style={{
                    padding: 15,
                    borderBottomWidth: 1,
                    borderBottomColor: colors.border,
                  }}
                  // Pass military time 'HH:MM'
                  onPress={() => handleTimeSelect(timeSlot.value)}
                >
                  <Text style={{
                    fontSize: 16,
                    color: colors.text,
                  }}>{timeSlot.label}</Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
            <TouchableOpacity style={{
              backgroundColor: '#EF4444',
              borderRadius: 12,
              padding: 15,
              alignItems: 'center',
              marginTop: 20,
            }} onPress={() => setShowTimePicker(false)}>
              <Text style={{
                color: 'white',
                fontSize: 16,
                fontWeight: 'bold',
              }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: { flex: 1 },
  form: { padding: 20 },
  inputGroup: { marginBottom: 20 },
  textArea: { height: 100, textAlignVertical: 'top' },
  row: { flexDirection: 'row' },
  dateList: { maxHeight: 300 },
  timeList: { maxHeight: 300 },
});

export default EditEvent;