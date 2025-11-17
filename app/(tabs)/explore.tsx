import { StyleSheet } from 'react-native';

import ParallaxScrollView from '@/components/parallax-scroll-view';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { IconSymbol } from '@/components/ui/icon-symbol';

export default function TabTwoScreen() {
  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: '#FFE4E1', dark: '#4A4A4A' }}
      headerImage={
        <IconSymbol
          size={52}
          color="#FF6B6B"
          name="info.circle.fill"
          style={styles.headerImage}
        />
      }>
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">About Safety Features</ThemedText>
      </ThemedView>

      <ThemedView style={styles.contentContainer}>
        <ThemedText style={styles.description}>
          This app is designed to help women stay safe by providing quick access to emergency services and location sharing.
        </ThemedText>

        <ThemedView style={styles.featureContainer}>
          <IconSymbol name="location.fill" size={24} color="#FF6B6B" />
          <ThemedText style={styles.featureText}>
            <ThemedText type="defaultSemiBold">Live Location Sharing:</ThemedText> Automatically shares your current location with emergency contacts via SMS.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.featureContainer}>
          <IconSymbol name="message.fill" size={24} color="#FF6B6B" />
          <ThemedText style={styles.featureText}>
            <ThemedText type="defaultSemiBold">Emergency Alerts:</ThemedText> Sends instant SMS alerts to selected contacts with your location.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.featureContainer}>
          <IconSymbol name="person.2.fill" size={24} color="#FF6B6B" />
          <ThemedText style={styles.featureText}>
            <ThemedText type="defaultSemiBold">Contact Management:</ThemedText> Select up to 3 trusted contacts who will receive your alerts.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.featureContainer}>
          <IconSymbol name="hand.raised.fill" size={24} color="#FF6B6B" />
          <ThemedText style={styles.featureText}>
            <ThemedText type="defaultSemiBold">Quick Access:</ThemedText> One-tap emergency button for immediate assistance.
          </ThemedText>
        </ThemedView>

        <ThemedView style={styles.disclaimerContainer}>
          <ThemedText style={styles.disclaimerTitle}>Important:</ThemedText>
          <ThemedText style={styles.disclaimerText}>
            • Ensure location services are enabled{'\n'}
            • Grant SMS and contacts permissions{'\n'}
            • Test the emergency button regularly{'\n'}
            • Keep your phone charged and accessible
          </ThemedText>
        </ThemedView>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  headerImage: {
    color: '#FF6B6B',
    top: '50%',
    left: 0,
    right: 0,
    position: 'absolute',
    alignSelf: 'center',
    transform: [{ translateY: -26 }],
  },
  titleContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  contentContainer: {
    paddingHorizontal: 20,
  },
  description: {
    marginBottom: 20,
    lineHeight: 24,
  },
  featureContainer: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 16,
    gap: 12,
  },
  featureText: {
    flex: 1,
    lineHeight: 22,
  },
  disclaimerContainer: {
    marginTop: 20,
    padding: 16,
    backgroundColor: '#FFF5F5',
    borderRadius: 8,
    borderLeftWidth: 4,
    borderLeftColor: '#FF6B6B',
  },
  disclaimerTitle: {
    fontWeight: 'bold',
    marginBottom: 8,
    color: '#FF6B6B',
  },
  disclaimerText: {
    lineHeight: 20,
  },
});
