import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  Alert,
  ScrollView,
  Switch,
  Image,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from '@react-navigation/native';
import { useTheme } from '../context/ThemeContext';

const Profile = ({ navigation }) => {
  const [user, setUser] = useState(null);
  const [bookings, setBookings] = useState([]);
  const [events, setEvents] = useState([]);
  const [profileImage, setProfileImage] = useState(null);
  const { isDarkMode, colors, toggleTheme } = useTheme();

  useEffect(() => {
    loadUserData();
    loadBookings();
    loadEvents();
  }, []);

  // Reload data when screen is focused
  useFocusEffect(
    React.useCallback(() => {
      loadUserData();
      loadBookings();
      loadEvents();
    }, [])
  );

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        // Load profile image if exists
        if (parsedUser.profileImage) {
          setProfileImage(parsedUser.profileImage);
        }
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleImageUpload = () => {
    console.log('🖼️ handleImageUpload called');
    
    // For web: use file input
    if (typeof window !== 'undefined' && window.document) {
      console.log('Creating file input...');
      const input = document.createElement('input');
      input.type = 'file';
      input.accept = 'image/*';
      
      input.onchange = async (e) => {
        console.log('File selected:', e.target.files[0]);
        const file = e.target.files[0];
        if (file) {
          // Check file size (max 5MB)
          if (file.size > 5 * 1024 * 1024) {
            Alert.alert('Error', 'Image size should be less than 5MB');
            return;
          }

          // Convert to base64
          const reader = new FileReader();
          reader.onloadend = async () => {
            const base64Image = reader.result;
            setProfileImage(base64Image);
            
            // Save to user data
            try {
              const userData = await AsyncStorage.getItem('user');
              if (userData) {
                const parsedUser = JSON.parse(userData);
                parsedUser.profileImage = base64Image;
                await AsyncStorage.setItem('user', JSON.stringify(parsedUser));
                setUser(parsedUser);
                
                // Show success message
                console.log('✅ Profile picture updated successfully!');
                Alert.alert('Success! ✅', 'Profile picture updated successfully!');
                
                // Also show browser alert as backup for web
                if (typeof window !== 'undefined') {
                  setTimeout(() => {
                    window.alert('✅ Profile picture updated successfully!');
                  }, 100);
                }
              }
            } catch (error) {
              console.error('Error saving profile image:', error);
              Alert.alert('Error', 'Failed to save profile picture');
              if (typeof window !== 'undefined') {
                window.alert('❌ Failed to save profile picture');
              }
            }
          };
          reader.readAsDataURL(file);
        }
      };
      
      console.log('Triggering file input click...');
      input.click();
      console.log('File input clicked');
    } else {
      Alert.alert('Info', 'Image upload is available on web platform');
    }
  };

  const handleRemoveImage = async () => {
    console.log('🗑️ handleRemoveImage called');
    
    try {
      setProfileImage(null);
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        delete parsedUser.profileImage;
        await AsyncStorage.setItem('user', JSON.stringify(parsedUser));
        setUser(parsedUser);
        
        if (typeof window !== 'undefined') {
          window.alert('✅ Profile picture removed successfully!');
        } else {
          Alert.alert('Success', 'Profile picture removed');
        }
      }
    } catch (error) {
      console.error('Error removing profile image:', error);
      if (typeof window !== 'undefined') {
        window.alert('❌ Failed to remove profile picture');
      } else {
        Alert.alert('Error', 'Failed to remove profile picture');
      }
    }
  };

  const loadBookings = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      const bookingsData = await AsyncStorage.getItem('bookings');
      
      if (bookingsData) {
        const allBookings = JSON.parse(bookingsData);
        console.log('Profile - All bookings loaded:', allBookings.length);
        
        if (userData) {
          const currentUser = JSON.parse(userData);
          console.log('Profile - Current user:', currentUser);
          
          // Admin sees all bookings, regular user sees only their bookings
          if (currentUser.role === 'admin') {
            console.log('Profile - Admin: showing all bookings');
            setBookings(allBookings);
          } else {
            const userBookings = allBookings.filter(booking => booking.userId === currentUser.id);
            console.log('Profile - User: showing user bookings:', userBookings.length);
            setBookings(userBookings);
          }
        }
      } else {
        console.log('Profile - No bookings found');
        setBookings([]);
      }
    } catch (error) {
      console.error('Error loading bookings:', error);
    }
  };

  const loadEvents = async () => {
    try {
      const eventsData = await AsyncStorage.getItem('events');
      if (eventsData) {
        setEvents(JSON.parse(eventsData));
      }
    } catch (error) {
      console.error('Error loading events:', error);
    }
  };

  const getTotalSpent = () => {
    return bookings.reduce((total, booking) => total + booking.totalPrice, 0);
  };

  const getTotalSeatsBooked = () => {
    return bookings.reduce((total, booking) => total + booking.seats, 0);
  };

  const getAdminStats = () => {
    const totalBookings = bookings.length;
    const totalRevenue = bookings.reduce((total, booking) => {
      const price = booking.totalPrice || 0;
      console.log(`Adding booking revenue: ${price}, running total: ${total + price}`);
      return total + price;
    }, 0);
    const activeEvents = events.filter(e => e.availableSeats > 0).length;
    
    console.log('Admin Stats:', { 
      totalBookings, 
      totalRevenue, 
      activeEvents,
      bookingsData: bookings 
    });
    
    return { totalBookings, totalRevenue, activeEvents };
  };

  const renderStatCard = (title, value, icon, color) => (
    <View style={[styles.statCard, { borderLeftColor: color }]}>
      <View style={styles.statHeader}>
        <Ionicons name={icon} size={24} color={color} />
        <Text style={styles.statTitle}>{title}</Text>
      </View>
      <Text style={[styles.statValue, { color }]}>{value}</Text>
    </View>
  );

  const renderMenuItem = (icon, title, onPress, color = '#374151') => (
    <TouchableOpacity style={styles.menuItem} onPress={onPress}>
      <View style={styles.menuItemLeft}>
        <Ionicons name={icon} size={24} color={color} />
        <Text style={styles.menuItemText}>{title}</Text>
      </View>
      <Ionicons name="chevron-forward" size={20} color="#9CA3AF" />
    </TouchableOpacity>
  );

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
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
    content: {
      flex: 1,
    },
    profileCard: {
      backgroundColor: colors.card,
      padding: 20,
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    avatar: {
      width: 80,
      height: 80,
      borderRadius: 40,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginBottom: 15,
    },
    avatarText: {
      fontSize: 32,
      fontWeight: 'bold',
      color: 'white',
    },
    userName: {
      fontSize: 22,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 5,
    },
    userEmail: {
      fontSize: 16,
      color: colors.textSecondary,
    },
    statsSection: {
      padding: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 15,
    },
    statCard: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 15,
      marginBottom: 10,
      borderLeftWidth: 4,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    statHeader: {
      flexDirection: 'row',
      alignItems: 'center',
      marginBottom: 8,
    },
    statTitle: {
      fontSize: 14,
      color: colors.textSecondary,
      marginLeft: 8,
    },
    statValue: {
      fontSize: 24,
      fontWeight: 'bold',
    },
    menuSection: {
      padding: 20,
    },
    menuItem: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'space-between',
      backgroundColor: colors.card,
      padding: 15,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    menuItemLeft: {
      flexDirection: 'row',
      alignItems: 'center',
    },
    menuItemText: {
      fontSize: 16,
      color: colors.text,
      marginLeft: 12,
    },
    userCard: {
      backgroundColor: colors.card,
      padding: 20,
      flexDirection: 'row',
      alignItems: 'center',
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    userAvatar: {
      width: 60,
      height: 60,
      borderRadius: 30,
      backgroundColor: colors.primary,
      justifyContent: 'center',
      alignItems: 'center',
      marginRight: 15,
    },
    userAvatarImage: {
      width: 60,
      height: 60,
      borderRadius: 30,
      borderWidth: 2,
      borderColor: colors.primary,
    },
    cameraButton: {
      position: 'absolute',
      bottom: 0,
      right: -5,
      backgroundColor: colors.primary,
      width: 28,
      height: 28,
      borderRadius: 14,
      justifyContent: 'center',
      alignItems: 'center',
      borderWidth: 2,
      borderColor: colors.card,
    },
    editProfileButton: {
      flexDirection: 'row',
      alignItems: 'center',
      justifyContent: 'center',
      padding: 12,
      borderRadius: 12,
      borderWidth: 1,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    editProfileText: {
      fontSize: 16,
      fontWeight: '600',
      marginLeft: 8,
    },
    userInfo: {
      flex: 1,
    },
    roleTag: {
      backgroundColor: colors.primary + '20',
      paddingHorizontal: 10,
      paddingVertical: 4,
      borderRadius: 12,
      alignSelf: 'flex-start',
      marginTop: 5,
    },
    roleText: {
      fontSize: 12,
      color: colors.primary,
      fontWeight: '600',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.headerTitle}>Profile</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* User Info Card */}
        <View style={styles.userCard}>
          <View style={{ marginRight: 15 }}>
            {profileImage ? (
              <Image 
                source={{ uri: profileImage }} 
                style={styles.userAvatarImage}
              />
            ) : (
              <View style={styles.userAvatar}>
                <Ionicons name="person" size={40} color="white" />
              </View>
            )}
          </View>
          <View style={styles.userInfo}>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
            <Text style={styles.userEmail}>{user?.email || 'user@example.com'}</Text>
            <View style={styles.roleTag}>
              <Text style={styles.roleText}>{user?.role?.toUpperCase() || 'USER'}</Text>
            </View>
          </View>
        </View>

        {/* Edit Profile Button */}
        <View style={{ paddingHorizontal: 20, paddingTop: 15 }}>
          <TouchableOpacity
            style={[styles.editProfileButton, { backgroundColor: colors.card, borderColor: colors.border }]}
            onPress={() => {
              console.log('Edit Profile button clicked');
              
              // For web: use confirm dialog
              if (typeof window !== 'undefined') {
                if (profileImage) {
                  const choice = window.confirm('Do you want to upload a new photo?\n\nClick OK to upload new photo\nClick Cancel to remove current photo');
                  if (choice) {
                    handleImageUpload();
                  } else {
                    const confirmRemove = window.confirm('Are you sure you want to remove your profile picture?');
                    if (confirmRemove) {
                      handleRemoveImage();
                    }
                  }
                } else {
                  handleImageUpload();
                }
              } else {
                // For mobile: use Alert
                Alert.alert(
                  'Edit Profile Picture',
                  'Choose an option',
                  [
                    {
                      text: 'Upload New Photo',
                      onPress: handleImageUpload
                    },
                    profileImage && {
                      text: 'Remove Photo',
                      onPress: handleRemoveImage,
                      style: 'destructive'
                    },
                    {
                      text: 'Cancel',
                      style: 'cancel'
                    }
                  ].filter(Boolean)
                );
              }
            }}
          >
            <Ionicons name="create-outline" size={20} color={colors.primary} />
            <Text style={[styles.editProfileText, { color: colors.text }]}>Edit Profile Picture</Text>
          </TouchableOpacity>
        </View>

        {/* Stats Section */}
        {user?.role === 'admin' ? (
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Admin Statistics</Text>
            {renderStatCard('Total Events', events.length, 'calendar', '#10B981')}
            {renderStatCard('Total Bookings', getAdminStats().totalBookings, 'book', '#3B82F6')}
            {renderStatCard('Revenue', `₹${getAdminStats().totalRevenue}`, 'cash', '#F59E0B')}
            {renderStatCard('Active Events', getAdminStats().activeEvents, 'checkmark-circle', '#10B981')}
          </View>
        ) : (
          <View style={styles.statsSection}>
            <Text style={styles.sectionTitle}>Your Statistics</Text>
            {renderStatCard('Total Bookings', bookings.length, 'book', '#3B82F6')}
            {renderStatCard('Seats Booked', getTotalSeatsBooked(), 'people', '#10B981')}
            {renderStatCard('Total Spent', `₹${getTotalSpent()}`, 'cash', '#F59E0B')}
          </View>
        )}

        {/* Menu Section */}
        <View style={styles.menuSection}>
          <Text style={styles.sectionTitle}>Menu</Text>
          
          {renderMenuItem('settings', 'Account Settings', () => navigation.navigate('Settings'))}
          
          {user?.role === 'admin' && (
            <>
              {renderMenuItem('add-circle', 'Add New Event', () => navigation.navigate('AddEvent'))}
              {renderMenuItem('list', 'Manage Events', () => navigation.navigate('Events'))}
              {renderMenuItem('analytics', 'Analytics', () => navigation.navigate('Analytics'))}
              {renderMenuItem('notifications', 'Notifications', () => navigation.navigate('Notifications'))}
            </>
          )}
          
          {user?.role === 'user' && (
            <>
              {renderMenuItem('calendar', 'Browse Events', () => navigation.navigate('Events'))}
              {renderMenuItem('book', 'My Bookings', () => navigation.navigate('Bookings'))}
            </>
          )}
          
          {renderMenuItem('help-circle', 'Help & Support', () => navigation.navigate('HelpSupport'))}
          {renderMenuItem('information-circle', 'About', () => navigation.navigate('About'))}
          
          {/* Dark Mode Toggle */}
          <View style={[styles.menuItem, { backgroundColor: colors.card, borderBottomColor: colors.border }]}>
            <View style={styles.menuItemLeft}>
              <Ionicons name={isDarkMode ? "moon" : "sunny"} size={24} color={colors.text} />
              <Text style={[styles.menuItemText, { color: colors.text }]}>Dark Mode</Text>
            </View>
            <Switch
              value={isDarkMode}
              onValueChange={toggleTheme}
              trackColor={{ false: '#D1D5DB', true: '#10B981' }}
              thumbColor={isDarkMode ? '#FFFFFF' : '#F3F4F6'}
            />
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Profile;
