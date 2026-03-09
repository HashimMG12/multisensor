import { ESP_BASE_URL, ESP_CONNECT_TIMEOUT_MS, ESP_ENDPOINTS } from '../constants/esp';

/**
 * Check if the ESP at base URL is reachable.
 * Tries /api/status first (discovery), then / (moisture ping), then /api/distance.
 */
export async function checkEspConnection(
  baseUrl: string = ESP_BASE_URL
): Promise<boolean> {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), ESP_CONNECT_TIMEOUT_MS);
  try {
    const urls = [
      `${baseUrl}${ESP_ENDPOINTS.status}`,
      `${baseUrl}${ESP_ENDPOINTS.ping}`,
      `${baseUrl}${ESP_ENDPOINTS.distance}`,
    ];
    for (const url of urls) {
      try {
        const res = await fetch(url, {
          method: 'GET',
          signal: controller.signal,
        });
        if (res.ok) return true;
      } catch {
        continue;
      }
    }
    return false;
  } catch {
    return false;
  } finally {
    clearTimeout(timeout);
  }
}
