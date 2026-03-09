import React, { createContext, useCallback, useContext, useState } from 'react';
import { ESP_BASE_URL } from '../constants/esp';
import { checkEspConnection } from '../services/connectionService';

type ConnectionState = 'idle' | 'connecting' | 'connected' | 'error';

interface ConnectionContextValue {
  baseUrl: string;
  isConnected: boolean;
  connectionState: ConnectionState;
  error: string | null;
  connect: () => Promise<void>;
  disconnect: () => void;
}

const ConnectionContext = createContext<ConnectionContextValue | null>(null);

export function ConnectionProvider({ children }: { children: React.ReactNode }) {
  const [baseUrl] = useState(ESP_BASE_URL);
  const [connectionState, setConnectionState] = useState<ConnectionState>('idle');
  const [error, setError] = useState<string | null>(null);

  const connect = useCallback(async () => {
    setError(null);
    setConnectionState('connecting');
    try {
      const ok = await checkEspConnection(baseUrl);
      if (ok) {
        setConnectionState('connected');
      } else {
        setConnectionState('error');
        setError(
          "Could not reach ESP32. Connect your phone to the ESP's WiFi hotspot first, then try again."
        );
      }
    } catch (e) {
      setConnectionState('error');
      setError(e instanceof Error ? e.message : 'Connection failed');
    }
  }, [baseUrl]);

  const disconnect = useCallback(() => {
    setConnectionState('idle');
    setError(null);
  }, []);

  const value: ConnectionContextValue = {
    baseUrl,
    isConnected: connectionState === 'connected',
    connectionState,
    error,
    connect,
    disconnect,
  };

  return (
    <ConnectionContext.Provider value={value}>
      {children}
    </ConnectionContext.Provider>
  );
}

export function useConnection() {
  const ctx = useContext(ConnectionContext);
  if (!ctx) throw new Error('useConnection must be used within ConnectionProvider');
  return ctx;
}
