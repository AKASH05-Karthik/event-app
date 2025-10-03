import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  SafeAreaView,
  ScrollView,
  TextInput,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useTheme } from '../context/ThemeContext';

const Settings = ({ navigation }) => {
  const { colors } = useTheme();
  const [user, setUser] = useState(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isEditing, setIsEditing] = useState(false);
  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  useEffect(() => {
    loadUserData();
  }, []);

  const loadUserData = async () => {
    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        setUser(parsedUser);
        setName(parsedUser.name || '');
        setEmail(parsedUser.email || '');
      }
    } catch (error) {
      console.error('Error loading user data:', error);
    }
  };

  const handleSaveProfile = async () => {
    console.log('💾 Saving profile...');
    
    // Validation
    if (!name.trim()) {
      if (typeof window !== 'undefined') {
        window.alert('❌ Name cannot be empty');
      } else {
        Alert.alert('Error', 'Name cannot be empty');
      }
      return;
    }

    if (!email.trim()) {
      if (typeof window !== 'undefined') {
        window.alert('❌ Email cannot be empty');
      } else {
        Alert.alert('Error', 'Email cannot be empty');
      }
      return;
    }

    // Email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      if (typeof window !== 'undefined') {
        window.alert('❌ Please enter a valid email address');
      } else {
        Alert.alert('Error', 'Please enter a valid email address');
      }
      return;
    }

    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        parsedUser.name = name;
        parsedUser.email = email;
        
        await AsyncStorage.setItem('user', JSON.stringify(parsedUser));
        setUser(parsedUser);
        setIsEditing(false);
        
        console.log('✅ Profile updated successfully');
        if (typeof window !== 'undefined') {
          window.alert('✅ Profile updated successfully!');
        } else {
          Alert.alert('Success', 'Profile updated successfully!');
        }
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      if (typeof window !== 'undefined') {
        window.alert('❌ Failed to update profile');
      } else {
        Alert.alert('Error', 'Failed to update profile');
      }
    }
  };

  const handleChangePassword = async () => {
    console.log('🔒 Changing password...');
    
    // Validation
    if (!currentPassword) {
      if (typeof window !== 'undefined') {
        window.alert('❌ Please enter your current password');
      } else {
        Alert.alert('Error', 'Please enter your current password');
      }
      return;
    }

    if (!newPassword) {
      if (typeof window !== 'undefined') {
        window.alert('❌ Please enter a new password');
      } else {
        Alert.alert('Error', 'Please enter a new password');
      }
      return;
    }

    if (newPassword.length < 6) {
      if (typeof window !== 'undefined') {
        window.alert('❌ Password must be at least 6 characters long');
      } else {
        Alert.alert('Error', 'Password must be at least 6 characters long');
      }
      return;
    }

    if (newPassword !== confirmPassword) {
      if (typeof window !== 'undefined') {
        window.alert('❌ New passwords do not match');
      } else {
        Alert.alert('Error', 'New passwords do not match');
      }
      return;
    }

    try {
      const userData = await AsyncStorage.getItem('user');
      if (userData) {
        const parsedUser = JSON.parse(userData);
        
        // Verify current password
        console.log('Stored password:', parsedUser.password);
        console.log('Entered password:', currentPassword);
        
        // If no password exists, allow setting a new one
        if (parsedUser.password && parsedUser.password !== currentPassword) {
          if (typeof window !== 'undefined') {
            window.alert(`❌ Current password is incorrect\n\nHint: Your current password is "${parsedUser.password}"`);
          } else {
            Alert.alert('Error', 'Current password is incorrect');
          }
          return;
        }
        
        // If no password exists, inform user
        if (!parsedUser.password) {
          console.log('No password exists, setting new password...');
        }

        // Update password
        parsedUser.password = newPassword;
        await AsyncStorage.setItem('user', JSON.stringify(parsedUser));
        setUser(parsedUser);
        
        // Clear password fields
        setCurrentPassword('');
        setNewPassword('');
        setConfirmPassword('');
        
        console.log('✅ Password changed successfully');
        if (typeof window !== 'undefined') {
          window.alert('✅ Password changed successfully!');
        } else {
          Alert.alert('Success', 'Password changed successfully!');
        }
      }
    } catch (error) {
      console.error('Error changing password:', error);
      if (typeof window !== 'undefined') {
        window.alert('❌ Failed to change password');
      } else {
        Alert.alert('Error', 'Failed to change password');
      }
    }
  };

  const styles = StyleSheet.create({
    container: {
      flex: 1,
      backgroundColor: colors.background,
    },
    header: {
      flexDirection: 'row',
      alignItems: 'center',
      paddingHorizontal: 20,
      paddingVertical: 15,
      backgroundColor: colors.card,
      borderBottomWidth: 1,
      borderBottomColor: colors.border,
    },
    backButton: {
      marginRight: 15,
    },
    headerTitle: {
      fontSize: 20,
      fontWeight: 'bold',
      color: colors.text,
    },
    content: {
      flex: 1,
    },
    section: {
      padding: 20,
    },
    sectionTitle: {
      fontSize: 18,
      fontWeight: 'bold',
      color: colors.text,
      marginBottom: 15,
    },
    card: {
      backgroundColor: colors.card,
      borderRadius: 12,
      padding: 20,
      marginBottom: 20,
      shadowColor: '#000',
      shadowOffset: { width: 0, height: 1 },
      shadowOpacity: 0.05,
      shadowRadius: 2,
      elevation: 2,
    },
    inputGroup: {
      marginBottom: 15,
    },
    label: {
      fontSize: 14,
      fontWeight: '600',
      color: colors.text,
      marginBottom: 8,
    },
    input: {
      borderWidth: 1,
      borderColor: colors.border,
      borderRadius: 12,
      padding: 12,
      fontSize: 16,
      backgroundColor: colors.background,
      color: colors.text,
    },
    inputDisabled: {
      backgroundColor: colors.border,
      opacity: 0.6,
    },
    buttonRow: {
      flexDirection: 'row',
      justifyContent: 'space-between',
      marginTop: 10,
    },
    button: {
      flex: 1,
      backgroundColor: colors.primary,
      borderRadius: 12,
      padding: 15,
      alignItems: 'center',
      marginHorizontal: 5,
    },
    buttonSecondary: {
      backgroundColor: colors.card,
      borderWidth: 1,
      borderColor: colors.border,
    },
    buttonText: {
      color: 'white',
      fontSize: 16,
      fontWeight: 'bold',
    },
    buttonTextSecondary: {
      color: colors.text,
    },
    infoText: {
      fontSize: 14,
      color: colors.textSecondary,
      marginTop: 10,
      fontStyle: 'italic',
    },
  });

  return (
    <SafeAreaView style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity 
          style={styles.backButton}
          onPress={() => navigation.goBack()}
        >
          <Ionicons name="arrow-back" size={24} color={colors.text} />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>Settings</Text>
      </View>

      <ScrollView style={styles.content}>
        {/* Profile Information Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Profile Information</Text>
          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                value={name}
                onChangeText={setName}
                placeholder="Enter your name"
                placeholderTextColor={colors.textSecondary}
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <TextInput
                style={[styles.input, !isEditing && styles.inputDisabled]}
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                placeholderTextColor={colors.textSecondary}
                keyboardType="email-address"
                autoCapitalize="none"
                editable={isEditing}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Role</Text>
              <TextInput
                style={[styles.input, styles.inputDisabled]}
                value={user?.role?.toUpperCase() || 'USER'}
                editable={false}
              />
              <Text style={styles.infoText}>Role cannot be changed</Text>
            </View>

            <View style={styles.buttonRow}>
              {!isEditing ? (
                <TouchableOpacity
                  style={styles.button}
                  onPress={() => setIsEditing(true)}
                >
                  <Text style={styles.buttonText}>Edit Profile</Text>
                </TouchableOpacity>
              ) : (
                <>
                  <TouchableOpacity
                    style={[styles.button, styles.buttonSecondary]}
                    onPress={() => {
                      setIsEditing(false);
                      loadUserData(); // Reset to original values
                    }}
                  >
                    <Text style={[styles.buttonText, styles.buttonTextSecondary]}>Cancel</Text>
                  </TouchableOpacity>
                  <TouchableOpacity
                    style={styles.button}
                    onPress={handleSaveProfile}
                  >
                    <Text style={styles.buttonText}>Save Changes</Text>
                  </TouchableOpacity>
                </>
              )}
            </View>
          </View>
        </View>

        {/* Change Password Section */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Change Password</Text>
          
          {/* Show current password helper */}
          <TouchableOpacity
            style={[styles.card, { marginBottom: 10, padding: 15, backgroundColor: colors.isDark ? '#1E3A8A' : '#DBEAFE' }]}
            onPress={async () => {
              try {
                const userData = await AsyncStorage.getItem('user');
                if (userData) {
                  const parsedUser = JSON.parse(userData);
                  console.log('Full user data:', parsedUser);
                  
                  if (parsedUser.password) {
                    if (typeof window !== 'undefined') {
                      window.alert(`Your current password is:\n\n"${parsedUser.password}"`);
                    }
                  } else {
                    if (typeof window !== 'undefined') {
                      window.alert('No password is set for this account.\n\nYou can set a new password by entering:\n- Any text in "Current Password"\n- Your desired password in "New Password"\n- Confirm it\n\nNote: Since no password exists, any current password will work.');
                    }
                  }
                }
              } catch (error) {
                console.error('Error loading password:', error);
              }
            }}
          >
            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center' }}>
              <Ionicons name="information-circle" size={20} color={colors.primary} />
              <Text style={{ fontSize: 14, color: colors.primary, marginLeft: 8, fontWeight: '600' }}>
                Forgot your password? Tap here to see it
              </Text>
            </View>
          </TouchableOpacity>

          <View style={styles.card}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Current Password</Text>
              <View style={{ position: 'relative' }}>
                <TextInput
                  style={styles.input}
                  value={currentPassword}
                  onChangeText={setCurrentPassword}
                  placeholder="Enter current password"
                  placeholderTextColor={colors.textSecondary}
                  secureTextEntry={!showCurrentPassword}
                />
                <TouchableOpacity
                  style={{ position: 'absolute', right: 12, top: 12 }}
                  onPress={() => setShowCurrentPassword(!showCurrentPassword)}
                >
                  <Ionicons 
                    name={showCurrentPassword ? "eye-off" : "eye"} 
                    size={24} 
                    color={colors.textSecondary} 
                  />
                </TouchableOpacity>
              </View>
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>New Password</Text>
              <TextInput
                style={styles.input}
                value={newPassword}
                onChangeText={setNewPassword}
                placeholder="Enter new password (min 6 characters)"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>Confirm New Password</Text>
              <TextInput
                style={styles.input}
                value={confirmPassword}
                onChangeText={setConfirmPassword}
                placeholder="Confirm new password"
                placeholderTextColor={colors.textSecondary}
                secureTextEntry
              />
            </View>

            <TouchableOpacity
              style={styles.button}
              onPress={handleChangePassword}
            >
              <Text style={styles.buttonText}>Change Password</Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

export default Settings;
