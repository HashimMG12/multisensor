import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import ColorPicker from 'react-native-wheel-color-picker';
import { rw, rh } from '../utils/responsive';
import {
  sendOn,
  sendOff,
  checkConnection,
  getStatus,
  sendColorByHex,
  setMode,
} from '../HttpService';

const solidColors = [
  { name: 'Red', hex: '#FF0000' },
  { name: 'Green', hex: '#00FF00' },
  { name: 'Blue', hex: '#0000FF' },
  { name: 'Yellow', hex: '#FFFF00' },
  { name: 'Pink', hex: '#FF00FF' },
  { name: 'Cyan', hex: '#00FFFF' },
  { name: 'White', hex: '#FFFFFF' },
  { name: 'Orange', hex: '#FF8800' },
];

export function RgbColorsScreen(): React.JSX.Element {
  const [selectedColor, setSelectedColor] = useState('#3498db');
  const [isOn, setIsOn] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [isCheckingConnection, setIsCheckingConnection] = useState(true);
  const colorPickerRef = useRef<any>(null);
  const isInitialMount = useRef(true);
  const lastAlertTime = useRef<number>(0);

  useEffect(() => {
    const checkConnectionStatus = async () => {
      setIsCheckingConnection(true);
      const connected = await checkConnection();
      setIsConnected(connected);

      if (connected) {
        const status = await getStatus();
        if (status) {
          try {
            const parsed = JSON.parse(status);
            if (parsed && typeof parsed.state === 'string') {
              setIsOn(parsed.state.toUpperCase().includes('ON'));
            } else {
              setIsOn(status.toUpperCase().includes('ON'));
            }
          } catch {
            setIsOn(status.toUpperCase().includes('ON'));
          }
        }
      }
      setIsCheckingConnection(false);
      if (isInitialMount.current) {
        isInitialMount.current = false;
      }
    };

    checkConnectionStatus();
    const interval = setInterval(checkConnectionStatus, 5000);
    return () => clearInterval(interval);
  }, []);

  const ensureManualMode = async (): Promise<boolean> => {
    if (!isConnected || isCheckingConnection) {
      return false;
    }
    return setMode('manual');
  };

  const handlePress = async () => {
    if (isCheckingConnection || !isConnected) {
      return;
    }

    let success: boolean;
    if (isOn) {
      success = await sendOff();
      if (success) setIsOn(false);
    } else {
      success = await sendOn();
      if (success) setIsOn(true);
    }

    if (!success) {
      Alert.alert('Error', 'Failed to send command');
    }
  };

  const handleColorSelect = async (hex: string) => {
    if (isCheckingConnection || !isConnected) {
      return;
    }

    const manualOk = await ensureManualMode();
    if (!manualOk) {
      return;
    }

    setSelectedColor(hex);
    const success = await sendColorByHex(hex);
    if (success) {
      setIsOn(true);
    } else {
      Alert.alert('Error', 'Failed to send color command');
    }
  };

  const onColorChange = (color: string) => {
    setSelectedColor(color);
  };

  const onColorChangeComplete = async (color: string) => {
    if (isInitialMount.current || isCheckingConnection) {
      return;
    }
    if (!isConnected) {
      const now = Date.now();
      if (now - lastAlertTime.current < 1000) {
        return;
      }
      lastAlertTime.current = now;
      Alert.alert('Error', 'Not connected to ESP32');
      return;
    }

    const manualOk = await ensureManualMode();
    if (!manualOk) {
      return;
    }

    const success = await sendColorByHex(color);
    if (success) {
      setIsOn(true);
    } else {
      Alert.alert('Error', 'Failed to send color command');
    }
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['bottom']}>
      <ScrollView
        style={styles.container}
        contentContainerStyle={styles.contentContainer}
      >
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>COLOR PICKER</Text>
          </View>
          <View style={styles.colorPickerContainer}>
            <ColorPicker
              ref={colorPickerRef}
              color={selectedColor}
              onColorChange={onColorChange}
              onColorChangeComplete={onColorChangeComplete}
              thumbSize={rw(40)}
              sliderSize={rw(40)}
              noSnap
              row={false}
              swatchesLast={false}
              swatches={false}
              discrete={false}
            />
          </View>
        </View>

        <View style={styles.solid}>
          <View style={styles.solidHeader}>
            <Text style={styles.solidTitle}>SOLID COLORS</Text>
          </View>

          <View style={styles.colorSwatches}>
            {solidColors.map(color => (
              <TouchableOpacity
                key={color.hex}
                style={[
                  styles.colorSwatch,
                  {
                    backgroundColor: color.hex,
                    borderWidth: selectedColor === color.hex ? rw(3) : 0,
                    borderColor: '#ffffff',
                  },
                ]}
                onPress={() => handleColorSelect(color.hex)}
                activeOpacity={0.8}
              >
                {selectedColor === color.hex && (
                  <Text style={styles.checkmark}>✓</Text>
                )}
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <View style={styles.selectedColorContainer}>
          <View
            style={[
              styles.selectedColorPreview,
              { backgroundColor: selectedColor },
            ]}
          />
          <Text style={styles.selectedColorText}>{selectedColor}</Text>
        </View>

        <View style={styles.statusContainer}>
          <View
            style={[
              styles.statusDot,
              { backgroundColor: isConnected ? '#4CAF50' : '#f44336' },
            ]}
          />
          <Text style={styles.statusText}>
            {isConnected ? 'Connected' : 'Disconnected'}
          </Text>
        </View>

        <TouchableOpacity
          style={[
            styles.toggleButton,
            isOn ? styles.toggleOn : styles.toggleOff,
            !isConnected && styles.buttonDisabled,
          ]}
          onPress={handlePress}
          activeOpacity={0.8}
          disabled={!isConnected}
        >
          <Text style={styles.toggleButtonText}>{isOn ? 'Turn Off' : 'Turn On'}</Text>
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  container: {
    flex: 1,
  },
  contentContainer: {
    paddingHorizontal: rw(24),
    paddingBottom: rh(24),
  },
  section: {
    marginBottom: rh(10),
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: rh(16),
  },
  sectionTitle: {
    fontSize: rh(14),
    fontWeight: '600',
    color: '#a0a0a0',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  solidHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: rh(16),
  },
  solidTitle: {
    fontSize: rh(14),
    fontWeight: '600',
    color: '#a0a0a0',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  solid: {
    marginBottom: rh(5),
  },
  colorSwatches: {
    flexDirection: 'row',
    flexWrap: 'nowrap',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  colorSwatch: {
    width: rw(50),
    height: rh(50),
    borderRadius: rw(25),
    justifyContent: 'center',
    alignItems: 'center',
  },
  checkmark: {
    fontSize: rh(24),
    fontWeight: 'bold',
    color: '#ffffff',
  },
  selectedColorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: rh(20),
    paddingVertical: rh(5),
    paddingHorizontal: rw(20),
    backgroundColor: '#2d2d44',
    borderRadius: rw(12),
  },
  selectedColorPreview: {
    width: rw(40),
    height: rh(40),
    borderRadius: rw(20),
    marginRight: rw(16),
    borderWidth: rw(2),
    borderColor: '#ffffff',
  },
  selectedColorText: {
    fontSize: rh(18),
    fontWeight: '600',
    color: '#ffffff',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: rh(32),
    marginBottom: rh(16),
  },
  statusDot: {
    width: rw(12),
    height: rh(12),
    borderRadius: rw(6),
    marginRight: rw(8),
  },
  statusText: {
    fontSize: rh(16),
    color: '#ffffff',
    fontWeight: '600',
  },
  toggleButton: {
    marginTop: rh(8),
    paddingVertical: rh(14),
    borderRadius: rw(999),
    alignItems: 'center',
    justifyContent: 'center',
  },
  toggleOn: {
    backgroundColor: '#f44336',
  },
  toggleOff: {
    backgroundColor: '#00c853',
  },
  buttonDisabled: {
    opacity: 0.4,
  },
  toggleButtonText: {
    fontSize: rh(16),
    fontWeight: '700',
    color: '#ffffff',
  },
});

