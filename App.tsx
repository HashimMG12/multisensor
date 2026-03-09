/**
 * ESP32 Multi Sensor Hub - 3-in-1 app (Distance, Moisture, Temperature & Humidity)
 */

import React from 'react';
import { StatusBar } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ConnectionProvider } from './src/context/ConnectionContext';
import {
  HomeScreen,
  DistanceScreen,
  MoistureScreen,
  SensorScreen,
  RgbHubScreen,
} from './src/screens';
import type { RootStackParamList } from './src/types/navigation';

const Stack = createNativeStackNavigator<RootStackParamList>();

function App(): React.JSX.Element {
  return (
    <SafeAreaProvider>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      <ConnectionProvider>
        <NavigationContainer>
          <Stack.Navigator
            initialRouteName="Home"
            screenOptions={{
              headerShown: false,
              contentStyle: { backgroundColor: '#FFFFFF' },
            }}
          >
            <Stack.Screen name="Home" component={HomeScreen} />
            <Stack.Screen name="Distance" component={DistanceScreen} />
            <Stack.Screen name="Moisture" component={MoistureScreen} />
            <Stack.Screen name="Sensor" component={SensorScreen} />
            <Stack.Screen name="Rgb" component={RgbHubScreen} />
          </Stack.Navigator>
        </NavigationContainer>
      </ConnectionProvider>
    </SafeAreaProvider>
  );
}

export default App;
