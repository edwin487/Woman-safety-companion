import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Location from 'expo-location';
import * as SMS from 'expo-sms';

// Africa's Talking SMS API Configuration
// Replace these with your actual Africa's Talking credentials
const AFRICASTALKING_USERNAME = 'emsilimba07@gmail.com'; // Your Africa's Talking username (full email)
const AFRICASTALKING_PASSWORD = 'Edoh@0289';
const AFRICASTALKING_API_KEY = 'atsk_cf076d7ec03507abb1caadffd8815ec467689abce491fa2335160a11364fbec4d71bc8f9'; // Your Africa's Talking API key
const AFRICASTALKING_SENDER_ID = null; // Optional: Your registered sender ID (set when you register one)

const AFRICASTALKING_API_URL = 'https://api.africastalking.com/version1/messaging';

interface Contact {
  id: string;
  name: string;
  phoneNumbers?: { number: string }[];
}

const STORAGE_KEY = 'emergency_contacts';

export const getEmergencyContacts = async (): Promise<Contact[]> => {
  try {
    const stored = await AsyncStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch (error) {
    console.error('Failed to load emergency contacts:', error);
    return [];
  }
};

export const getCurrentLocation = async (): Promise<{ latitude: number; longitude: number } | null> => {
  try {
    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      throw new Error('Location permission not granted');
    }

    const location = await Location.getCurrentPositionAsync({
      accuracy: Location.Accuracy.High,
    });

    return {
      latitude: location.coords.latitude,
      longitude: location.coords.longitude,
    };
  } catch (error) {
    console.error('Failed to get location:', error);
    return null;
  }
};

export const sendEmergencyAlert = async (message: string = 'EMERGENCY: I need help!'): Promise<boolean> => {
  try {
    const contacts = await getEmergencyContacts();
    if (contacts.length === 0) {
      throw new Error('No emergency contacts selected');
    }

    const location = await getCurrentLocation();

    let alertMessage = message;

    if (location) {
      // Get location name in parallel with message formatting
      const locationName = await getLocationName(location.latitude, location.longitude);
      const locationUrl = `https://www.google.com/maps?q=${location.latitude},${location.longitude}`;
      alertMessage += `\n\nMy location: ${locationName}\n${locationUrl}`;
    } else {
      alertMessage += '\n\nLocation unavailable';
    }

    const phoneNumbers = contacts
      .map(contact => contact.phoneNumbers?.[0]?.number)
      .filter(Boolean) as string[];

    if (phoneNumbers.length === 0) {
      throw new Error('No valid phone numbers found');
    }

    // Try Africa's Talking SMS API first for automated sending
    try {
      const smsResponse = await fetch(AFRICASTALKING_API_URL, {
        method: 'POST',
        headers: {
          'Accept': 'application/json',
          'Content-Type': 'application/x-www-form-urlencoded',
          'apiKey': AFRICASTALKING_API_KEY,
        },
        body: new URLSearchParams({
          username: AFRICASTALKING_USERNAME,
          to: phoneNumbers.join(','), // Send to all contacts at once
          message: alertMessage,
          ...(AFRICASTALKING_SENDER_ID ? { from: AFRICASTALKING_SENDER_ID } : {}),
        } as any).toString(),
      });

      if (smsResponse.ok) {
        const result = await smsResponse.json();
        console.log('Africa\'s Talking SMS sent successfully:', result);

        // Check if SMS was sent successfully
        if (result.SMSMessageData?.Recipients?.length > 0) {
          const successful = result.SMSMessageData.Recipients.filter((recipient: any) =>
            recipient.status === 'Success'
          );
          if (successful.length > 0) {
            console.log(`SMS sent successfully to ${successful.length} recipients`);
            return true;
          }
        }
      } else {
        console.warn('Africa\'s Talking API error:', smsResponse.status, await smsResponse.text());
      }
    } catch (apiError) {
      console.warn('Africa\'s Talking SMS failed, falling back to device SMS:', apiError);
    }

    // Fallback to device SMS if Africa's Talking fails
    const isAvailable = await SMS.isAvailableAsync();
    if (!isAvailable) {
      throw new Error('SMS is not available on this device');
    }

    // Send SMS to each contact individually for better reliability
    // Note: Due to mobile platform restrictions, Expo SMS API opens the SMS app
    // This is the expected behavior - user must tap "Send" to complete the SMS
    let successCount = 0;
    for (const phoneNumber of phoneNumbers) {
      try {
        const { result } = await SMS.sendSMSAsync([phoneNumber], alertMessage);
        if (result === 'sent') {
          successCount++;
        }
      } catch (error) {
        console.error(`Failed to send SMS to ${phoneNumber}:`, error);
      }
    }

    return successCount > 0;
  } catch (error) {
    console.error('Failed to send emergency alert:', error);
    return false;
  }
};

export const formatLocationForSharing = (latitude: number, longitude: number): string => {
  // Try to get location name using reverse geocoding
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
};

export const getLocationName = async (latitude: number, longitude: number): Promise<string> => {
  try {
    const location = await Location.reverseGeocodeAsync({
      latitude,
      longitude,
    });

    if (location && location.length > 0) {
      const place = location[0];
      const parts = [];
      if (place.city) parts.push(place.city);
      if (place.region) parts.push(place.region);
      if (place.country) parts.push(place.country);

      return parts.join(', ') || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    }
  } catch (error) {
    console.error('Failed to get location name:', error);
  }

  return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
};
