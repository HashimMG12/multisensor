import React, { useState, useCallback, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConnection } from '../context/ConnectionContext';
import { fetchMoisture, type MoistureReading } from '../services/moistureService';
import { rw, rh } from '../utils/responsive';

const MOISTURE_POLL_INTERVAL_MS = 2000;

import type { MoistureScreenProps } from '../types/navigation';

export function MoistureScreen({ navigation }: MoistureScreenProps): React.JSX.Element {
  const { baseUrl, isConnected } = useConnection();
  const [reading, setReading] = useState<MoistureReading | null>(null);
  const [loading, setLoading] = useState(true);

  const loadReading = useCallback(async () => {
    const data = await fetchMoisture(baseUrl);
    setReading(data);
  }, [baseUrl]);

  useEffect(() => {
    if (!isConnected) {
      setLoading(false);
      return;
    }
    setLoading(true);
    loadReading().finally(() => setLoading(false));
    const id = setInterval(loadReading, MOISTURE_POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [isConnected, baseUrl, loadReading]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Moisture</Text>
        </View>

        {!isConnected ? (
          <View style={styles.centerContent}>
            <Text style={styles.message}>Not connected. Go back and connect to ESP32.</Text>
          </View>
        ) : loading ? (
          <View style={styles.centerContent}>
            <ActivityIndicator size="large" color="#0D9488" />
            <Text style={styles.loadingText}>Loading…</Text>
          </View>
        ) : (
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.connectedBadge}>
              <View style={styles.connectedDot} />
              <Text style={styles.connectedText}>Live sensor readings</Text>
            </View>
            <View style={styles.readingsCard}>
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Raw ADC</Text>
                <Text style={styles.readingValue}>
                  {reading?.adcRaw != null ? reading.adcRaw : '—'}
                </Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Voltage</Text>
                <Text style={styles.readingValue}>
                  {reading?.voltage != null
                    ? `${reading.voltage.toFixed(2)} V`
                    : '—'}
                </Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Moisture</Text>
                <Text style={[styles.readingValue, styles.moistureHighlight]}>
                  {reading?.moisturePercent != null
                    ? `${Math.round(reading.moisturePercent)}%`
                    : '—'}
                </Text>
              </View>
              <View style={styles.rowDivider} />
              <View style={styles.readingRow}>
                <Text style={styles.readingLabel}>Status</Text>
                <Text style={styles.readingValueStatus} numberOfLines={2}>
                  {reading?.status ?? '—'}
                </Text>
              </View>
            </View>
          </ScrollView>
        )}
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
  backBtn: {
    marginBottom: rh(8),
  },
  backText: {
    fontSize: rh(16),
    color: '#0D9488',
    fontWeight: '600',
  },
  title: {
    fontSize: rh(24),
    fontWeight: '700',
    color: '#1E293B',
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  message: {
    fontSize: rh(16),
    color: '#64748B',
    textAlign: 'center',
  },
  loadingText: {
    fontSize: rh(16),
    color: '#64748B',
    marginTop: rh(16),
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: rh(40),
  },
  connectedBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: rw(8),
    paddingVertical: rh(10),
    paddingHorizontal: rh(16),
    backgroundColor: '#D1FAE5',
    borderRadius: rh(20),
    marginBottom: rh(24),
    alignSelf: 'flex-start',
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
  readingsCard: {
    backgroundColor: '#F8FAFC',
    borderRadius: rw(16),
    paddingVertical: rh(20),
    paddingHorizontal: rw(20),
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  readingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: rh(12),
  },
  rowDivider: {
    height: 1,
    backgroundColor: '#E2E8F0',
  },
  readingLabel: {
    fontSize: rh(14),
    color: '#64748B',
    fontWeight: '500',
  },
  readingValue: {
    fontSize: rh(15),
    fontWeight: '600',
    color: '#1E293B',
  },
  moistureHighlight: {
    color: '#0D9488',
    fontSize: rh(16),
  },
  readingValueStatus: {
    fontSize: rh(13),
    fontWeight: '500',
    color: '#1E293B',
    maxWidth: '60%',
    textAlign: 'right',
  },
});
