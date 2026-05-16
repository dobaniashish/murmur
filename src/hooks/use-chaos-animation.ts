import { useEffect, useRef, useState } from 'react';

import type { RecordingState } from './use-audio-recorder';

type UseChaosAnimationOptions = {
  recordingState: RecordingState;
  getFrequencyData: () => Uint8Array | null;
};

/**
 * Hook for calculating chaos value based on audio levels for visual effects.
 * Throttled to ~30fps for performance.
 */
export function useChaosAnimation({
  recordingState,
  getFrequencyData,
}: UseChaosAnimationOptions) {
  const [chaos, setChaos] = useState(0);
  const chaosAnimationRef = useRef<number | null>(null);
  const lastChaosUpdateRef = useRef<number>(0);

  useEffect(() => {
    if (recordingState !== 'recording') {
      if (chaosAnimationRef.current) {
        cancelAnimationFrame(chaosAnimationRef.current);
        chaosAnimationRef.current = null;
      }
      return;
    }

    const updateChaos = (timestamp: number) => {
      const timeSinceLastUpdate = timestamp - lastChaosUpdateRef.current;

      // Throttle to ~30fps (every 33ms)
      if (timeSinceLastUpdate >= 33) {
        lastChaosUpdateRef.current = timestamp;
        const frequencyData = getFrequencyData();
        if (frequencyData) {
          // Calculate average volume from frequency data
          const sum = frequencyData.reduce((acc, val) => acc + val, 0);
          const average = sum / frequencyData.length;
          // Map 0-255 to 0.05-1.05
          const normalizedChaos = 0.01 + (average / 255) * 1;
          setChaos(normalizedChaos);
        } else {
          setChaos(0);
        }
      }
      chaosAnimationRef.current = requestAnimationFrame(updateChaos);
    };

    chaosAnimationRef.current = requestAnimationFrame(updateChaos);

    return () => {
      if (chaosAnimationRef.current) {
        cancelAnimationFrame(chaosAnimationRef.current);
      }
    };
  }, [recordingState, getFrequencyData]);

  const resetChaos = () => setChaos(0);

  return { chaos, resetChaos };
}
