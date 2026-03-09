import React, { useState, useCallback, useRef, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useConnection } from '../context/ConnectionContext';
import { connectAndFetchDistance, type DistanceData } from '../services/distanceService';
import { rw, rh } from '../utils/responsive';

const POLL_INTERVAL_MS = 1500;
const MAX_DISTANCE_CM = 400;

function getBarFillRatio(distance: number | undefined): number {
  if (distance == null || distance < 0) return 0;
  return Math.max(0, Math.min(1, 1 - distance / MAX_DISTANCE_CM));
}

import type { DistanceScreenProps } from '../types/navigation';

export function DistanceScreen({ navigation }: DistanceScreenProps): React.JSX.Element {
  const { baseUrl, isConnected } = useConnection();
  const [distanceData, setDistanceData] = useState<DistanceData | null>(null);
  const [loading, setLoading] = useState(true);
  const pollRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const stopPolling = useCallback(() => {
    if (pollRef.current) {
      clearInterval(pollRef.current);
      pollRef.current = null;
    }
  }, []);

  const startPolling = useCallback(() => {
    stopPolling();
    const poll = async () => {
      try {
        const data = await connectAndFetchDistance(baseUrl);
        setDistanceData(data);
      } catch {
        setDistanceData(null);
      }
    };
    poll();
    pollRef.current = setInterval(poll, POLL_INTERVAL_MS);
  }, [baseUrl, stopPolling]);

  useEffect(() => {
    if (!isConnected) {
      setLoading(false);
      return;
    }
    setLoading(true);
    const run = async () => {
      try {
        const data = await connectAndFetchDistance(baseUrl);
        setDistanceData(data);
      } catch {
        setDistanceData(null);
      } finally {
        setLoading(false);
      }
    };
    run();
    startPolling();
    return () => stopPolling();
  }, [isConnected, baseUrl, startPolling, stopPolling]);

  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn}>
            <Text style={styles.backText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.title}>Distance</Text>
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
          <View style={styles.content}>
            <View style={styles.panel}>
              <View style={styles.readoutHeader}>
                <Text style={styles.readoutLabel}>DISTANCE</Text>
                <View style={styles.liveBadge}>
                  <View style={styles.liveDot} />
                  <Text style={styles.liveText}>LIVE</Text>
                </View>
              </View>
              <Text style={styles.readoutValue}>
                {distanceData?.distance != null
                  ? distanceData.distance.toFixed(2)
                  : '—'}
              </Text>
              <Text style={styles.readoutUnit}>
                {distanceData?.distance != null ? (distanceData.unit ?? 'cm') : ''}
              </Text>
              {distanceData?.status ? (
                <Text style={styles.readoutStatus}>{distanceData.status}</Text>
              ) : null}
              <View style={styles.barWrap}>
                <View style={styles.barTrack}>
                  <View
                    style={[
                      styles.barFill,
                      {
                        width: `${getBarFillRatio(distanceData?.distance) * 100}%`,
                      },
                    ]}
                  />
                </View>
                <View style={styles.barLabels}>
                  <Text style={styles.barLabel}>Near</Text>
                  <Text style={styles.barLabel}>Far</Text>
                </View>
              </View>
            </View>
          </View>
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
  content: {
    flex: 1,
  },
  panel: {
    backgroundColor: '#F8FAFC',
    borderRadius: rw(16),
    paddingVertical: rh(28),
    paddingHorizontal: rw(28),
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  readoutHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: rh(16),
  },
  readoutLabel: {
    fontSize: rh(11),
    fontWeight: '600',
    color: '#64748B',
    letterSpacing: 1.4,
  },
  liveBadge: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  liveDot: {
    width: rh(6),
    height: rh(6),
    borderRadius: rh(3),
    backgroundColor: '#059669',
    marginRight: rw(6),
  },
  liveText: {
    fontSize: rh(10),
    fontWeight: '600',
    color: '#059669',
  },
  readoutValue: {
    fontSize: rh(56),
    fontWeight: '700',
    color: '#1E293B',
  },
  readoutUnit: {
    fontSize: rh(15),
    color: '#64748B',
    marginTop: rh(2),
  },
  readoutStatus: {
    fontSize: rh(13),
    color: '#64748B',
    marginTop: rh(12),
  },
  barWrap: {
    marginTop: rh(28),
  },
  barTrack: {
    width: '100%',
    height: rh(8),
    backgroundColor: '#E2E8F0',
    borderRadius: rh(4),
    overflow: 'hidden',
  },
  barFill: {
    height: '100%',
    backgroundColor: '#0D9488',
    borderRadius: rh(4),
  },
  barLabels: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: rh(8),
  },
  barLabel: {
    fontSize: rh(10),
    color: '#64748B',
  },
});
