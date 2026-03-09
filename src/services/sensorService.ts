import { ESP_BASE_URL, ESP_ENDPOINTS } from '../constants/esp';

const REQUEST_TIMEOUT_MS = 3000;

export interface SensorData {
  temperature: number;
  humidity: number;
  unit: string;
  timestamp: number;
}

export async function fetchSensorData(
  baseUrl: string = ESP_BASE_URL
): Promise<SensorData | null> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const response = await fetch(`${baseUrl}${ESP_ENDPOINTS.data}`, {
      method: 'GET',
      signal: controller.signal,
    });
    if (response.ok) {
      const data = await response.json();
      return {
        temperature: parseFloat(data.temperature) || 0,
        humidity: parseFloat(data.humidity) || 0,
        unit: data.unit || 'C',
        timestamp: parseInt(data.timestamp, 10) || Date.now(),
      };
    }
  } catch {
    // ignore
  } finally {
    clearTimeout(timeoutId);
  }
  return null;
}
