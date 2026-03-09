/**
 * Default IP of ESP module when running as WiFi hotspot (AP mode).
 * Ensure the phone is connected to the ESP's WiFi before connecting.
 */
export const ESP_DEFAULT_IP = '192.168.4.1';
export const ESP_CONNECT_TIMEOUT_MS = 8000;
export const ESP_BASE_URL = `http://${ESP_DEFAULT_IP}`;

/** Endpoints used across sensors */
export const ESP_ENDPOINTS = {
  ping: '/',
  status: '/api/status',
  data: '/api/data',
  distance: '/api/distance',
  raw: '/api/raw',
  temperature: '/api/temperature',
  humidity: '/api/humidity',
} as const;
