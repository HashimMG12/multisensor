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
import { fetchSensorData, type SensorData } from '../services/sensorService';
import { rw, rh } from '../utils/responsive';

const SENSOR_POLL_INTERVAL_MS = 2000;

function getTemperatureColor(temp: number): string {
  if (temp < 15) return '#4A90E2';
  if (temp < 25) return '#50C878';
  if (temp < 30) return '#FFB347';
  return '#FF3B30';
}

import type { SensorScreenProps } from '../types/navigation';

export function SensorScreen({ navigation }: SensorScreenProps): React.JSX.Element {
  const { baseUrl, isConnected } = useConnection();
  const [sensorData, setSensorData] = useState<SensorData | null>(null);
  const [loading, setLoading] = useState(true);

  const loadData = useCallback(async () => {
    const data = await fetchSensorData(baseUrl);
    setSensorData(data);
  }, [baseUrl]);

  useEffect(() => {
    if (!isConnected) {
      setLoading(false);
      return;
    }
    setLoading(true);
    loadData().finally(() => setLoading(false));
    const id = setInterval(loadData, SENSOR_POLL_INTERVAL_MS);
    return () => clearInterval(id);
  }, [isConnected, baseUrl, loadData]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Temperature & Humidity</Text>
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
            <View style={[styles.card, styles.temperatureCard, styles.cardSpacer]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardIcon}>🌡️</Text>
                <Text style={styles.cardTitle}>Temperature</Text>
              </View>
              <View style={styles.valueContainer}>
                <Text
                  style={[
                    styles.temperatureValue,
                    {
                      color: sensorData
                        ? getTemperatureColor(sensorData.temperature)
                        : '#1E293B',
                    },
                  ]}
                >
                  {sensorData?.temperature != null
                    ? sensorData.temperature.toFixed(1)
                    : '—'}
                </Text>
                <Text style={styles.unit}>°C</Text>
              </View>
            </View>

            <View style={[styles.card, styles.humidityCard]}>
              <View style={styles.cardHeader}>
                <Text style={styles.cardIcon}>💧</Text>
                <Text style={styles.cardTitle}>Humidity</Text>
              </View>
              <View style={styles.humidityCircle}>
                <Text style={styles.humidityValue}>
                  {sensorData?.humidity != null
                    ? sensorData.humidity.toFixed(0)
                    : '—'}
                </Text>
                <Text style={styles.humidityUnit}>%</Text>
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
  cardSpacer: {
    marginBottom: rh(20),
  },
  card: {
    backgroundColor: '#F8FAFC',
    borderRadius: rw(24),
    paddingHorizontal: rw(24),
    paddingVertical: rh(24),
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  temperatureCard: {
    borderLeftWidth: rw(4),
    borderLeftColor: '#FF6B6B',
  },
  humidityCard: {
    borderLeftWidth: rw(4),
    borderLeftColor: '#4ECDC4',
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: rh(20),
  },
  cardIcon: {
    fontSize: rh(28),
    marginRight: rw(12),
  },
  cardTitle: {
    fontSize: rh(18),
    fontWeight: '600',
    color: '#1E293B',
  },
  valueContainer: {
    flexDirection: 'row',
    alignItems: 'baseline',
    justifyContent: 'center',
    marginVertical: rh(16),
  },
  temperatureValue: {
    fontSize: rh(72),
    fontWeight: '700',
  },
  unit: {
    fontSize: rh(36),
    color: '#64748B',
    fontWeight: '300',
    marginLeft: rw(8),
  },
  humidityCircle: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: rh(16),
  },
  humidityValue: {
    fontSize: rh(56),
    fontWeight: '700',
    color: '#4ECDC4',
  },
  humidityUnit: {
    fontSize: rh(20),
    color: '#64748B',
    marginTop: rh(-4),
  },
});
