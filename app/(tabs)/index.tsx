import * as Haptics from 'expo-haptics';
import React, { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, TouchableOpacity } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';
import { getEmergencyContacts, sendEmergencyAlert } from '@/utils/safety';

export default function HomeScreen() {
  const [isSendingAlert, setIsSendingAlert] = useState(false);
  const handleEmergencyPress = async () => {
    try {
      await Haptics.notificationAsync(Haptics.NotificationFeedbackType.Error);

      const contacts = await getEmergencyContacts();
      if (contacts.length === 0) {
        Alert.alert(
          'No Emergency Contacts',
          'Please select emergency contacts in Settings first.',
          [{ text: 'OK' }]
        );
        return;
      }

      setIsSendingAlert(true);
      try {
        const success = await sendEmergencyAlert();
        if (success) {
          Alert.alert('Alert Sent', 'Emergency alert has been sent to your contacts.');
        } else {
          Alert.alert('Failed', 'Failed to send emergency alert. Please try again.');
        }
      } catch (error) {
        Alert.alert('Error', 'An error occurred while sending the alert.');
      } finally {
        setIsSendingAlert(false);
      }
    } catch (error) {
      Alert.alert('Error', 'An error occurred while sending the alert.');
    }
  };

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#FFE4E1', dark: '#4A4A4A' }}
      headerImage={
        <IconSymbol
          size={52}
          color="#FF6B6B"
          name="shield.fill"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Women Safety Companion</ThemedText>
      </ThemedView>

      <ThemedView style={styles.emergencyContainer}>
        <TouchableOpacity
          style={[styles.emergencyButton, isSendingAlert && styles.emergencyButtonDisabled]}
          onPress={handleEmergencyPress}
          activeOpacity={0.8}
          disabled={isSendingAlert}
        >
          {isSendingAlert ? (
            <>
              <ActivityIndicator size="large" color="white" />
              <ThemedText style={styles.emergencyButtonText}>SENDING...</ThemedText>
              <ThemedText style={styles.emergencySubText}>Please wait</ThemedText>
            </>
          ) : (
            <>
              <IconSymbol name="exclamationmark.triangle.fill" size={48} color="white" />
              <ThemedText style={styles.emergencyButtonText}>EMERGENCY</ThemedText>
              <ThemedText style={styles.emergencySubText}>Tap to send alert</ThemedText>
            </>
          )}
        </TouchableOpacity>
      </ThemedView>

      <ThemedView style={styles.instructionsContainer}>
        <ThemedText type="subtitle">How to Use:</ThemedText>
        <ThemedText style={styles.instructionText}>
          1. Go to Settings to select emergency contacts{'\n'}
          2. Tap the EMERGENCY button to send alerts{'\n'}
          3. Your location will be shared automatically
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  emergencyContainer: {
    alignItems: 'center',
    marginVertical: 20,
  },
  emergencyButton: {
    backgroundColor: '#FF3B30',
    borderRadius: 75,
    width: 150,
    height: 150,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 4,
    },
    shadowOpacity: 0.3,
    shadowRadius: 4.65,
    elevation: 8,
  },
  emergencyButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 8,
  },
  emergencySubText: {
    color: 'white',
    fontSize: 12,
    opacity: 0.9,
  },
  instructionsContainer: {
    marginTop: 20,
    paddingHorizontal: 20,
  },
  instructionText: {
    marginTop: 10,
    lineHeight: 24,
  },
  headerImage: {
    top: '50%',
    left: 0,
    right: 0,
    position: 'absolute',
    alignSelf: 'center',
    transform: [{ translateY: -26 }],
  },
  emergencyButtonDisabled: {
    opacity: 0.6,
  },
});
