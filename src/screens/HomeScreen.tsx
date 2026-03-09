import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConnection } from '../context/ConnectionContext';
import { rw, rh } from '../utils/responsive';

const SENSOR_CARDS = [
  { id: 'temperature', title: 'Temperature', subtitle: 'Temperature & humidity sensor' },
  { id: 'moisture', title: 'Moisture', subtitle: 'Soil moisture sensor' },
  { id: 'distance', title: 'Distance', subtitle: 'Ultrasonic distance sensor' },
  { id: 'rgb', title: 'RGB Light', subtitle: 'Colors, effects, mic & music' },
] as const;

type SensorId = (typeof SENSOR_CARDS)[number]['id'];

import type { HomeScreenProps } from '../types/navigation';

export function HomeScreen({ navigation }: HomeScreenProps): React.JSX.Element {
  const { connectionState, isConnected, error, connect } = useConnection();

  const handleConnect = () => {
    connect();
  };

  const handleCardPress = (id: SensorId) => {
    if (!isConnected) return;
    if (id === 'distance') {
      navigation.navigate('Distance');
    } else if (id === 'moisture') {
      navigation.navigate('Moisture');
    } else if (id === 'temperature') {
      navigation.navigate('Sensor');
    } else if (id === 'rgb') {
      navigation.navigate('Rgb');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>ESP32 Sensor Hub</Text>
          <Text style={styles.subtitle}>
            Connect to your ESP32, then tap a sensor to view readings.
          </Text>
        </View>

        <View style={styles.connectSection}>
          {connectionState === 'idle' && (
            <TouchableOpacity
              style={styles.connectButton}
              onPress={handleConnect}
              activeOpacity={0.85}
            >
              <Text style={styles.connectButtonText}>Scan & Connect to ESP32</Text>
            </TouchableOpacity>
          )}
          {connectionState === 'connecting' && (
            <View style={styles.connectingCard}>
              <ActivityIndicator size="small" color="#0D9488" />
              <Text style={styles.connectingText}>Scanning for ESP32…</Text>
            </View>
          )}
          {connectionState === 'connected' && (
            <View style={styles.connectedBadge}>
              <View style={styles.connectedDot} />
              <Text style={styles.connectedText}>Connected</Text>
            </View>
          )}
          {connectionState === 'error' && (
            <View style={styles.errorWrap}>
              <Text style={styles.errorText}>{error}</Text>
              <TouchableOpacity
                style={styles.connectButton}
                onPress={handleConnect}
                activeOpacity={0.85}
              >
                <Text style={styles.connectButtonText}>Try again</Text>
              </TouchableOpacity>
            </View>
          )}
        </View>

        <View style={styles.cardsContainer}>
          {SENSOR_CARDS.map((card) => (
            <TouchableOpacity
              key={card.id}
              style={[
                styles.card,
                !isConnected && styles.cardDisabled,
              ]}
              onPress={() => handleCardPress(card.id)}
              activeOpacity={0.85}
              disabled={!isConnected}
            >
              <Text style={styles.cardTitle}>{card.title}</Text>
              <Text style={styles.cardSubtitle}>{card.subtitle}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },
  container: {
    flex: 1,
    paddingHorizontal: rw(24),
    paddingVertical: rh(24),
  },
  header: {
    marginBottom: rh(24),
  },
  title: {
    fontSize: rh(26),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: rh(8),
  },
  subtitle: {
    fontSize: rh(14),
    color: '#64748B',
    lineHeight: rh(20),
  },
  connectSection: {
    marginBottom: rh(32),
    alignItems: 'center',
  },
  connectButton: {
    width: '100%',
    maxWidth: rw(320),
    paddingVertical: rh(16),
    paddingHorizontal: rw(24),
    borderRadius: rw(12),
    backgroundColor: '#0D9488',
    alignItems: 'center',
    justifyContent: 'center',
  },
  connectButtonText: {
    fontSize: rh(16),
    fontWeight: '600',
    color: '#FFFFFF',
  },
  connectingCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: rw(12),
    paddingVertical: rh(20),
    paddingHorizontal: rw(24),
    backgroundColor: '#F1F5F9',
    borderRadius: rw(12),
    width: '100%',
    maxWidth: rw(320),
  },
  connectingText: {
    fontSize: rh(15),
    color: '#334155',
    fontWeight: '500',
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(8),
    paddingVertical: rh(10),
    paddingHorizontal: rw(16),
    backgroundColor: '#D1FAE5',
    borderRadius: rh(20),
  },
  connectedDot: {
    width: rh(8),
    height: rh(8),
    borderRadius: rh(4),
    backgroundColor: '#059669',
  },
  connectedText: {
    fontSize: rh(14),
    fontWeight: '600',
    color: '#059669',
  },
  errorWrap: {
    width: '100%',
    maxWidth: rw(320),
    alignItems: 'center',
  },
  errorText: {
    fontSize: rh(14),
    color: '#64748B',
    textAlign: 'center',
    marginBottom: rh(16),
    paddingHorizontal: rw(8),
  },
  cardsContainer: {
    flex: 1,
    justifyContent: 'center',
    gap: rh(16),
  },
  card: {
    backgroundColor: '#F8FAFC',
    borderRadius: rw(16),
    paddingVertical: rh(24),
    paddingHorizontal: rw(24),
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  cardDisabled: {
    opacity: 0.6,
  },
  cardTitle: {
    fontSize: rh(20),
    fontWeight: '600',
    color: '#1E293B',
    marginBottom: rh(4),
  },
  cardSubtitle: {
    fontSize: rh(14),
    color: '#64748B',
  },
});
