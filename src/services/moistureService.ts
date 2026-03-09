import { ESP_BASE_URL, ESP_ENDPOINTS } from '../constants/esp';

const MOISTURE_TIMEOUT_MS = 5000;

export interface MoistureReading {
  adcRaw?: number;
  voltage?: number;
  moisturePercent?: number;
  status?: string;
}

export async function fetchMoisture(
  baseUrl: string = ESP_BASE_URL
): Promise<MoistureReading | null> {
  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), MOISTURE_TIMEOUT_MS);
    const res = await fetch(`${baseUrl}${ESP_ENDPOINTS.data}`, {
      method: 'GET',
      signal: controller.signal,
    });
    clearTimeout(timeout);
    if (!res.ok) return null;
    const contentType = res.headers.get('content-type') ?? '';

    let adcRaw: number | undefined;
    let voltage: number | undefined;
    let moisturePercent: number | undefined;
    let status: string | undefined;

    if (contentType.includes('application/json')) {
      const data = await res.json();
      adcRaw =
        typeof data.adc === 'number'
          ? data.adc
          : typeof data.raw === 'number'
            ? data.raw
            : undefined;
      voltage = typeof data.voltage === 'number' ? data.voltage : undefined;
      moisturePercent =
        typeof data.moisture === 'number'
          ? data.moisture
          : typeof data.moisturePercent === 'number'
            ? data.moisturePercent
            : typeof data.value === 'number'
              ? data.value
              : typeof data.reading === 'number'
                ? data.reading
                : undefined;
      status =
        typeof data.status === 'string'
          ? data.status
          : typeof data.state === 'string'
            ? data.state
            : undefined;
    } else {
      const text = await res.text();
      const num = parseFloat(text.trim());
      if (!Number.isNaN(num)) moisturePercent = num;
    }

    if (
      adcRaw === undefined &&
      voltage === undefined &&
      moisturePercent === undefined &&
      status === undefined
    ) {
      return null;
    }
    return { adcRaw, voltage, moisturePercent, status };
  } catch {
    return null;
  }
}
