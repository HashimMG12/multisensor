import { ESP_DEFAULT_IP, ESP_CONNECT_TIMEOUT_MS } from '../constants/esp';

export interface ESPDistanceResponse {
  cm?: number;
  in?: number;
  status?: string;
  status_class?: string;
  time?: string;
  sensor_status?: string;
}

export interface DistanceData {
  distance?: number;
  unit?: string;
  status?: string;
  raw?: string;
}

export async function connectAndFetchDistance(
  baseUrl: string = `http://${ESP_DEFAULT_IP}`
): Promise<DistanceData> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ESP_CONNECT_TIMEOUT_MS);

  try {
    try {
      const res = await fetch(`${baseUrl}/api/distance`, {
        method: 'GET',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as ESPDistanceResponse;
          const cm =
            typeof data.cm === 'number'
              ? data.cm
              : typeof data.cm === 'string'
                ? parseFloat(data.cm)
                : undefined;
          const distance =
            cm != null && Number.isFinite(cm) && cm >= 0 ? cm : undefined;
          return {
            distance,
            unit: 'cm',
            status: data.status,
            raw: JSON.stringify(data),
          };
        }
      }
    } catch {
      // continue to fallback
    }

    try {
      const res = await fetch(`${baseUrl}/api/raw`, {
        method: 'GET',
        signal: controller.signal,
        headers: { Accept: 'application/json' },
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = (await res.json()) as { d?: number };
          const d =
            typeof data.d === 'number'
              ? data.d
              : typeof data.d === 'string'
                ? parseFloat(data.d)
                : undefined;
          const distance =
            d != null && Number.isFinite(d) && d >= 0 ? d : undefined;
          return {
            distance,
            unit: 'cm',
            raw: JSON.stringify(data),
          };
        }
      }
    } catch {
      // ignore
    }

    return { raw: 'No JSON endpoint found' };
  } finally {
    clearTimeout(timeout);
  }
}
