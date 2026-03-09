import { NativeEventEmitter, NativeModules } from 'react-native';

const { MusicFileModule } = NativeModules;

export const MusicFileEvents = {
  VOLUME: 'MusicFileVolume',
  ERROR: 'MusicFileError',
  COMPLETE: 'MusicFileComplete',
} as const;

export interface MusicFileEventCallbacks {
  onVolume?: (level: number) => void;
  onComplete?: () => void;
  onError?: (message: string) => void;
}

function isAvailable(): boolean {
  return !!MusicFileModule;
}

function startPlayback(uri: string): void {
  if (!MusicFileModule) {
    return;
  }
  MusicFileModule.startPlayback(uri);
}

function stopPlayback(): void {
  if (!MusicFileModule) {
    return;
  }
  MusicFileModule.stopPlayback();
}

function subscribe(callbacks: MusicFileEventCallbacks): () => void {
  if (!MusicFileModule) {
    return () => {};
  }

  const emitter = new NativeEventEmitter(MusicFileModule);
  const subs = [
    emitter.addListener(MusicFileEvents.VOLUME, (level: number) => {
      callbacks.onVolume?.(level);
    }),
    emitter.addListener(MusicFileEvents.COMPLETE, () => {
      callbacks.onComplete?.();
    }),
    emitter.addListener(MusicFileEvents.ERROR, (message: string) => {
      callbacks.onError?.(message);
    }),
  ];

  return () => {
    subs.forEach(sub => sub.remove());
  };
}

export const MusicFilePlayer = {
  isAvailable,
  startPlayback,
  stopPlayback,
  subscribe,
};

