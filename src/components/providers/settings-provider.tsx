import { createContext, useContext, useEffect, useState } from 'react';

export interface WhisperModelInfo {
  id: string;
  name: string;
  size: string;
  description: string;
}

export const WHISPER_MODELS: WhisperModelInfo[] = [
  {
    id: 'Xenova/whisper-tiny',
    name: 'Whisper Tiny',
    size: '~75 MB',
    description: 'Fastest, lowest accuracy',
  },
  {
    id: 'Xenova/whisper-base',
    name: 'Whisper Base',
    size: '~150 MB',
    description: 'Good balance of speed and accuracy',
  },
  {
    id: 'Xenova/whisper-small',
    name: 'Whisper Small',
    size: '~500 MB',
    description: 'Slower, better accuracy',
  },
  {
    id: 'Xenova/whisper-medium',
    name: 'Whisper Medium',
    size: '~1.5 GB',
    description: 'Slowest, highest accuracy',
  },
];

export type WhisperModel = (typeof WHISPER_MODELS)[number]['id'];

interface Settings {
  whisperModel: WhisperModel;
  webGpuEnabled: boolean;
}

interface SettingsContextState extends Settings {
  webGpuSupported: boolean;
  isFirefox: boolean;
  setWhisperModel: (model: WhisperModel) => void;
  setWebGpuEnabled: (enabled: boolean) => void;
}

const STORAGE_KEY = 'murmur-settings';

function isFirefox(): boolean {
  return (
    typeof navigator !== 'undefined' && /Firefox/i.test(navigator.userAgent)
  );
}

// Firefox's WebGPU (wgpu/Naga) currently can't compile the WGSL shaders
// onnxruntime-web emits, so default new Firefox users to CPU. The toggle
// in the settings page still lets them opt in manually.
function getDefaultSettings(): Settings {
  return {
    whisperModel: 'Xenova/whisper-small',
    webGpuEnabled: !isFirefox(),
  };
}

const SettingsContext = createContext<SettingsContextState | undefined>(
  undefined
);

const VALID_WHISPER_MODELS = new Set<string>(WHISPER_MODELS.map((m) => m.id));

function loadSettings(): Settings {
  const defaults = getDefaultSettings();
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored) {
      const parsed = JSON.parse(stored);

      return {
        whisperModel: VALID_WHISPER_MODELS.has(parsed.whisperModel)
          ? parsed.whisperModel
          : defaults.whisperModel,
        webGpuEnabled:
          typeof parsed.webGpuEnabled === 'boolean'
            ? parsed.webGpuEnabled
            : defaults.webGpuEnabled,
      };
    }
  } catch (e) {
    console.warn('Failed to load settings from localStorage:', e);
  }
  return defaults;
}

function saveSettings(settings: Settings): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(settings));
  } catch (e) {
    console.warn('Failed to save settings to localStorage:', e);
  }
}

async function checkWebGpuSupport(): Promise<boolean> {
  if (!('gpu' in navigator)) {
    return false;
  }

  try {
    const adapter = await navigator.gpu.requestAdapter();
    return adapter !== null;
  } catch {
    return false;
  }
}

interface SettingsProviderProps {
  children: React.ReactNode;
}

export function SettingsProvider({ children }: SettingsProviderProps) {
  const [settings, setSettings] = useState<Settings>(loadSettings);
  const [webGpuSupported, setWebGpuSupported] = useState(false);

  // Check WebGPU support on mount
  useEffect(() => {
    checkWebGpuSupport().then((supported) => {
      setWebGpuSupported(supported);
      // If WebGPU is not supported, disable it in settings
      if (!supported) {
        setSettings((prev) => {
          const updated = { ...prev, webGpuEnabled: false };
          saveSettings(updated);
          return updated;
        });
      }
    });
  }, []);

  // Save settings whenever they change
  useEffect(() => {
    saveSettings(settings);
  }, [settings]);

  const setWhisperModel = (model: WhisperModel) => {
    setSettings((prev) => ({ ...prev, whisperModel: model }));
  };

  const setWebGpuEnabled = (enabled: boolean) => {
    setSettings((prev) => ({ ...prev, webGpuEnabled: enabled }));
  };

  const value: SettingsContextState = {
    ...settings,
    webGpuSupported,
    isFirefox: isFirefox(),
    setWhisperModel,
    setWebGpuEnabled,
  };

  return (
    <SettingsContext.Provider value={value}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const context = useContext(SettingsContext);
  if (context === undefined) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return context;
}
