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

// Helper function to format military time to display time
const formatMilitaryToDisplayTime = (militaryTime) => {
  const [hour, minute] = militaryTime.split(':').map(Number);
  const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
  const period = hour >= 12 ? 'PM' : 'AM';
  return `${displayHour}:${minute} ${period}`;
};

const AddEvent = ({ navigation }) => {
  const { colors } = useTheme();
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    date: '', // YYYY-MM-DD
    time: '', // HH:MM (Military Time)
    location: '',
    price: '',
    totalSeats: '',
    category: '',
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
    // The selectedDate object is an object representing a date, not a string
    const date = selectedDate instanceof Date ? selectedDate : new Date(selectedDate);
    const formattedDate = date.toISOString().split('T')[0]; // YYYY-MM-DD
    setFormData(prev => ({
      ...prev,
      date: formattedDate,
    }));
    setShowDatePicker(false);
  };

  // 🐛 FIX: Now saves military time (HH:MM) to formData.time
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
    console.log("=== SUBMIT BUTTON CLICKED ===");
    console.log("Form Data:", formData);

    // Validation
    if (!formData.title || !formData.description || !formData.date ||
      !formData.time || !formData.location || !formData.category) {
      Alert.alert('Error', 'Please fill in all required fields');
      return;
    }

    const totalSeatsInt = parseInt(formData.totalSeats);
    const priceFloat = parseFloat(formData.price);

    // Seats check
    if (totalSeatsInt <= 0 || isNaN(totalSeatsInt)) {
      Alert.alert('Error', 'Total seats must be a number greater than 0');
      return;
    }

    // Price check (allow 0 for free events)
    // Check if the input is empty OR if it cannot be parsed to a number
    if (formData.price === '' || isNaN(priceFloat)) {
      Alert.alert('Error', 'Please enter a valid price (e.g., 0 or 100)');
      return;
    }

    try {
      const existingEvents = await AsyncStorage.getItem('events');
      const events = existingEvents ? JSON.parse(existingEvents) : [];

      const newEvent = {
        id: Date.now(),
        title: formData.title,
        description: formData.description,
        date: formData.date,
        time: formData.time, // Stored as 'HH:MM'
        location: formData.location,
        price: priceFloat,
        totalSeats: totalSeatsInt,
        availableSeats: totalSeatsInt,
        category: formData.category,
        createdAt: new Date().toISOString(),
      };

      events.push(newEvent);
      await AsyncStorage.setItem('events', JSON.stringify(events));

      console.log('Event saved successfully:', newEvent);

      // Navigate directly to Events tab
      navigation.navigate('Events');

    } catch (error) {
      console.error('Error adding event:', error);
      Alert.alert('Error', 'Failed to add event: ' + error.message);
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
        }}>Add Event</Text>
        <View style={{ width: 24 }} />
      </View>

      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.content}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView showsVerticalScrollIndicator={false}>
          <View style={styles.form}>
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
                  borderRadius: 8,
                  padding: 12,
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
                  borderRadius: 8,
                  padding: 12,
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
                    borderRadius: 8,
                    padding: 12,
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
                    borderRadius: 8,
                    padding: 12,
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
                    {/* Display user-friendly time format */}
                    {formData.time ? formatMilitaryToDisplayTime(formData.time) : 'Select Time'}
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
                  borderRadius: 8,
                  padding: 12,
                  fontSize: 16,
                  color: colors.text,
                }}
                placeholder="Enter event location"
                placeholderTextColor={colors.textSecondary}
                value={formData.location}
                onChangeText={(value) => handleInputChange('location', value)}
              />
            </View>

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
                    borderRadius: 8,
                    padding: 12,
                    fontSize: 16,
                    color: colors.text,
                  }}
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  value={formData.price}
                  onChangeText={(value) => handleInputChange('price', value.replace(/[^0-9.]/g, ''))} // Allow numbers and a decimal point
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
                    borderRadius: 8,
                    padding: 12,
                    fontSize: 16,
                    color: colors.text,
                  }}
                  placeholder="0"
                  placeholderTextColor={colors.textSecondary}
                  value={formData.totalSeats}
                  onChangeText={(value) => handleInputChange('totalSeats', value.replace(/[^0-9]/g, ''))} // Only allow integers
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
                  borderRadius: 8,
                  padding: 12,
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
              borderRadius: 8,
              padding: 16,
              alignItems: 'center',
              marginTop: 20,
            }} onPress={handleSubmit}>
              <Text style={{
                color: 'white',
                fontSize: 18,
                fontWeight: 'bold',
              }}>Add Event</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Picker Modal */}
      <Modal visible={showDatePicker} transparent animationType="slide">
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'flex-end',
        }}>
          <View style={{
            backgroundColor: colors.card,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 20,
            maxHeight: '70%',
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 15,
              textAlign: 'center',
            }}>Select Date</Text>
            <ScrollView style={styles.dateList}>
              {Array.from({ length: 365 }, (_, i) => {
                const date = new Date();
                date.setDate(date.getDate() + i);
                const dateString = date.toISOString().split('T')[0];
                const displayDate = date.toLocaleDateString('en-US', {
                  weekday: 'long',
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                });
                return (
                  <TouchableOpacity
                    key={dateString}
                    style={{
                      padding: 15,
                      borderBottomWidth: 1,
                      borderBottomColor: colors.border,
                    }}
                    // Pass the full date object to handleDateSelect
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
            <TouchableOpacity
              style={{
                backgroundColor: '#EF4444',
                borderRadius: 8,
                padding: 12,
                alignItems: 'center',
                marginTop: 15,
              }}
              onPress={() => setShowDatePicker(false)}
            >
              <Text style={{
                color: 'white',
                fontSize: 16,
                fontWeight: '600',
              }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* Time Picker Modal */}
      <Modal visible={showTimePicker} transparent animationType="slide">
        <View style={{
          flex: 1,
          backgroundColor: 'rgba(0, 0, 0, 0.5)',
          justifyContent: 'flex-end',
        }}>
          <View style={{
            backgroundColor: colors.card,
            borderTopLeftRadius: 20,
            borderTopRightRadius: 20,
            padding: 20,
            maxHeight: '70%',
          }}>
            <Text style={{
              fontSize: 20,
              fontWeight: 'bold',
              color: colors.text,
              marginBottom: 15,
              textAlign: 'center',
            }}>Select Time</Text>
            <ScrollView style={styles.timeList}>
              {generateTimeSlots().map((timeSlot, index) => (
                <TouchableOpacity
                  key={timeSlot.value} // Use unique military time as key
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
            <TouchableOpacity
              style={{
                backgroundColor: '#EF4444',
                borderRadius: 8,
                padding: 12,
                alignItems: 'center',
                marginTop: 15,
              }}
              onPress={() => setShowTimePicker(false)}
            >
              <Text style={{
                color: 'white',
                fontSize: 16,
                fontWeight: '600',
              }}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
  },
  form: {
    padding: 20,
  },
  inputGroup: {
    marginBottom: 20,
  },
  textArea: {
    height: 100,
    textAlignVertical: 'top',
  },
  row: {
    flexDirection: 'row',
  },
  dateList: {
    maxHeight: 400,
  },
  timeList: {
    maxHeight: 400,
  },
});

export default AddEvent;