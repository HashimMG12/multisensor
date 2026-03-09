import type { NativeStackScreenProps } from '@react-navigation/native-stack';

export type RootStackParamList = {
  Home: undefined;
  Distance: undefined;
  Moisture: undefined;
  Sensor: undefined;
  Rgb: undefined;
};

export type HomeScreenProps = NativeStackScreenProps<RootStackParamList, 'Home'>;
export type DistanceScreenProps = NativeStackScreenProps<RootStackParamList, 'Distance'>;
export type MoistureScreenProps = NativeStackScreenProps<RootStackParamList, 'Moisture'>;
export type SensorScreenProps = NativeStackScreenProps<RootStackParamList, 'Sensor'>;
