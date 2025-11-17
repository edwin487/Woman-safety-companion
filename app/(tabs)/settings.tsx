import AsyncStorage from '@react-native-async-storage/async-storage';
import * as Contacts from 'expo-contacts';
import React, { useEffect, useState } from 'react';
import { Alert, ScrollView, StyleSheet, TextInput, TouchableOpacity, View } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

interface Contact {
  id: string;
  name: string;
  phoneNumbers?: { number?: string }[];
}

interface ExpoContact {
  id?: string;
  name: string;
  phoneNumbers?: { number: string }[];
}

const STORAGE_KEY = 'emergency_contacts';

export default function SettingsScreen() {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [filteredContacts, setFilteredContacts] = useState<Contact[]>([]);
  const [selectedContacts, setSelectedContacts] = useState<Contact[]>([]);
  const [hasPermission, setHasPermission] = useState<boolean | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [isLoadingContacts, setIsLoadingContacts] = useState(false);

  useEffect(() => {
    requestContactsPermission();
    loadSelectedContacts();
  }, []);

  useEffect(() => {
    if (contacts.length > 0) {
      const filtered = contacts.filter(contact =>
        contact.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
      setFilteredContacts(filtered);
    }
  }, [contacts, searchQuery]);

  const requestContactsPermission = async () => {
    const { status } = await Contacts.requestPermissionsAsync();
    setHasPermission(status === 'granted');
    if (status === 'granted') {
      loadContacts();
    }
  };

  const loadContacts = async () => {
    setIsLoadingContacts(true);
    try {
      const { data } = await Contacts.getContactsAsync({
        fields: [Contacts.Fields.PhoneNumbers],
        sort: Contacts.SortTypes.FirstName, // Sort contacts alphabetically for better UX
      });
      const filteredContacts: Contact[] = data
        .filter((contact) => contact.id && contact.phoneNumbers && contact.phoneNumbers.length > 0)
        .map((contact) => ({
          id: contact.id!,
          name: contact.name,
          phoneNumbers: contact.phoneNumbers,
        }));
      setContacts(filteredContacts);
    } catch (error) {
      Alert.alert('Error', 'Failed to load contacts');
    } finally {
      setIsLoadingContacts(false);
    }
  };

  const loadSelectedContacts = async () => {
    try {
      const stored = await AsyncStorage.getItem(STORAGE_KEY);
      if (stored) {
        setSelectedContacts(JSON.parse(stored));
      }
    } catch (error) {
      console.error('Failed to load selected contacts:', error);
    }
  };

  const saveSelectedContacts = async (contacts: Contact[]) => {
    try {
      await AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(contacts));
    } catch (error) {
      console.error('Failed to save selected contacts:', error);
    }
  };

  const toggleContact = (contact: Contact) => {
    const isSelected = selectedContacts.some(c => c.id === contact.id);
    let newSelected;

    if (isSelected) {
      newSelected = selectedContacts.filter(c => c.id !== contact.id);
    } else {
      if (selectedContacts.length >= 3) {
        Alert.alert('Limit Reached', 'You can select up to 3 emergency contacts');
        return;
      }
      newSelected = [...selectedContacts, contact];
    }

    setSelectedContacts(newSelected);
    saveSelectedContacts(newSelected);
  };

  const renderContact = ({ item }: { item: Contact }) => {
    const isSelected = selectedContacts.some(c => c.id === item.id);
    return (
      <TouchableOpacity
        style={[styles.contactItem, isSelected && styles.selectedContact]}
        onPress={() => toggleContact(item)}
      >
        <View style={styles.contactInfo}>
          <ThemedText type="defaultSemiBold">{item.name}</ThemedText>
          {item.phoneNumbers && item.phoneNumbers.length > 0 && (
            <ThemedText>{item.phoneNumbers[0].number}</ThemedText>
          )}
        </View>
        {isSelected && (
          <IconSymbol name="checkmark" size={20} color="#007AFF" />
        )}
      </TouchableOpacity>
    );
  };

  if (hasPermission === null) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>Requesting contacts permission...</ThemedText>
      </ThemedView>
    );
  }

  if (hasPermission === false) {
    return (
      <ThemedView style={styles.center}>
        <ThemedText>Contacts permission is required to select emergency contacts.</ThemedText>
        <TouchableOpacity style={styles.button} onPress={requestContactsPermission}>
          <ThemedText style={styles.buttonText}>Grant Permission</ThemedText>
        </TouchableOpacity>
      </ThemedView>
    );
  }

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#FFE4E1', dark: '#4A4A4A' }}
      headerImage={
        <IconSymbol
          size={52}
          color="#FF6B6B"
          name="gear"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">Emergency Contacts</ThemedText>
        <ThemedText>Select up to 3 contacts who will receive your alerts</ThemedText>
      </ThemedView>

      <ThemedView style={styles.selectedContainer}>
        <ThemedText type="subtitle">Selected Contacts ({selectedContacts.length}/3)</ThemedText>
        {selectedContacts.map(contact => (
          <ThemedView key={contact.id} style={styles.selectedContactItem}>
            <ThemedText>{contact.name}</ThemedText>
            <TouchableOpacity onPress={() => toggleContact(contact)}>
              <IconSymbol name="xmark" size={16} color="#FF6B6B" />
            </TouchableOpacity>
          </ThemedView>
        ))}
      </ThemedView>

      <ThemedView style={styles.contactsContainer}>
        <ThemedText type="subtitle">Available Contacts</ThemedText>
        <TextInput
          style={styles.searchInput}
          placeholder="Search contacts..."
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
        {isLoadingContacts ? (
          <ThemedView style={styles.loadingContainer}>
            <ThemedText style={styles.loadingText}>Loading contacts...</ThemedText>
          </ThemedView>
        ) : (
          <ScrollView style={styles.contactsList} showsVerticalScrollIndicator={true}>
            {(searchQuery ? filteredContacts : contacts).length > 0 ? (
              (searchQuery ? filteredContacts : contacts).map((contact) => (
                <View key={contact.id}>
                  {renderContact({ item: contact })}
                </View>
              ))
            ) : (
              <ThemedView style={styles.noContactsContainer}>
                <ThemedText style={styles.noContactsText}>
                  {searchQuery ? 'No contacts found matching your search' : 'No contacts available'}
                </ThemedText>
              </ThemedView>
            )}
          </ScrollView>
        )}
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  center: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  button: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 20,
    paddingVertical: 10,
    borderRadius: 8,
    marginTop: 20,
  },
  buttonText: {
    color: 'white',
    fontWeight: 'bold',
  },
  titleContainer: {
    gap: 8,
    marginBottom: 20,
  },
  selectedContainer: {
    marginBottom: 20,
  },
  selectedContactItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 10,
    backgroundColor: '#E8F4FD',
    borderRadius: 8,
    marginVertical: 2,
  },
  contactsContainer: {
    flex: 1,
  },
  contactsList: {
    flex: 1,
  },
  contactItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  selectedContact: {
    backgroundColor: '#F0F8FF',
  },
  contactInfo: {
    flex: 1,
  },
  headerImage: {
    top: '50%',
    left: 0,
    right: 0,
    position: 'absolute',
    alignSelf: 'center',
    transform: [{ translateY: -26 }],
  },
  searchInput: {
    height: 40,
    borderColor: '#E0E0E0',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 10,
    marginBottom: 10,
    backgroundColor: '#FFFFFF',
  },
  noContactsContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  noContactsText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 40,
  },
  loadingText: {
    textAlign: 'center',
    color: '#666',
    fontSize: 16,
  },
});
