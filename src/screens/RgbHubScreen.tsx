import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { RgbColorsScreen } from './RgbColorsScreen';
import { RgbEffectsScreen } from './RgbEffectsScreen';
import { RgbMicScreen } from './RgbMicScreen';
import { RgbMusicFileScreen } from './RgbMusicFileScreen';
import { rw, rh } from '../utils/responsive';

type RgbTabParamList = {
  Colors: undefined;
  Effects: undefined;
  Mic: undefined;
  Music: undefined;
};

const Tab = createBottomTabNavigator<RgbTabParamList>();

export function RgbHubScreen(): React.JSX.Element {
  return (
    <SafeAreaView style={styles.safeArea} edges={['top', 'bottom']}>
      <View style={styles.container}>
        <View style={styles.header}>
          <Text style={styles.title}>RGB Light</Text>
          <Text style={styles.subtitle}>
            Choose solid colors, party effects, mic mode, or music file mode.
          </Text>
        </View>
        <View style={styles.content}>
          <Tab.Navigator
            screenOptions={{
              headerShown: false,
              tabBarStyle: styles.tabBar,
              tabBarActiveTintColor: '#0D9488',
              tabBarInactiveTintColor: '#94A3B8',
              tabBarLabelStyle: styles.tabLabel,
            }}
          >
            <Tab.Screen name="Colors" component={RgbColorsScreen} />
            <Tab.Screen name="Effects" component={RgbEffectsScreen} />
            <Tab.Screen name="Mic" component={RgbMicScreen} />
            <Tab.Screen name="Music" component={RgbMusicFileScreen} />
          </Tab.Navigator>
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
  },
  header: {
    paddingHorizontal: rw(24),
    paddingTop: rh(16),
    paddingBottom: rh(8),
    backgroundColor: '#FFFFFF',
  },
  title: {
    fontSize: rh(22),
    fontWeight: '700',
    color: '#1E293B',
    marginBottom: rh(4),
  },
  subtitle: {
    fontSize: rh(13),
    color: '#64748B',
  },
  content: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  tabBar: {
    height: rh(60),
    borderTopColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
  },
  tabLabel: {
    fontSize: rh(11),
    fontWeight: '600',
  },
});

