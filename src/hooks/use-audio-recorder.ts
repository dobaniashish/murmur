import { useCallback, useRef, useState } from 'react';

export type RecordingState = 'idle' | 'recording' | 'processing';

type UseAudioRecorderReturn = {
  state: RecordingState;
  startRecording: () => Promise<void>;
  stopRecording: () => Promise<Float32Array | null>;
  getFrequencyData: () => Uint8Array | null;
};

/**
 * Hook for recording audio from the microphone and converting it to Float32Array
 * at 16kHz sample rate (required by Whisper models).
 */
export function useAudioRecorder(): UseAudioRecorderReturn {
  const [state, setState] = useState<RecordingState>('idle');
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const audioChunksRef = useRef<Blob[]>([]);
  const streamRef = useRef<MediaStream | null>(null);
  const audioContextRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const sourceRef = useRef<MediaStreamAudioSourceNode | null>(null);

  const startRecording = useCallback(async () => {
    if (state === 'recording') return;

    try {
      const stream = await navigator.mediaDevices.getUserMedia({
        audio: {
          channelCount: 1,
          sampleRate: 16000,
        },
      });

      streamRef.current = stream;
      audioChunksRef.current = [];

      // Set up audio analysis for visualization
      const audioContext = new AudioContext();
      const analyser = audioContext.createAnalyser();
      analyser.fftSize = 256;
      analyser.smoothingTimeConstant = 0.8;

      const source = audioContext.createMediaStreamSource(stream);
      source.connect(analyser);

      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      sourceRef.current = source;

      const mediaRecorder = new MediaRecorder(stream, {
        mimeType: MediaRecorder.isTypeSupported('audio/webm;codecs=opus')
          ? 'audio/webm;codecs=opus'
          : 'audio/webm',
      });

      mediaRecorder.ondataavailable = (event) => {
        if (event.data.size > 0) {
          audioChunksRef.current.push(event.data);
        }
      };

      mediaRecorderRef.current = mediaRecorder;
      mediaRecorder.start(100); // Collect data every 100ms
      setState('recording');
    } catch (error) {
      console.error('Failed to start recording:', error);
      setState('idle');
    }
  }, [state]);

  const stopRecording = useCallback(async (): Promise<Float32Array | null> => {
    if (!mediaRecorderRef.current || state !== 'recording') {
      return null;
    }

    setState('processing');

    // Clean up audio analysis
    sourceRef.current?.disconnect();
    sourceRef.current = null;
    analyserRef.current = null;
    if (audioContextRef.current) {
      await audioContextRef.current.close();
      audioContextRef.current = null;
    }

    return new Promise((resolve) => {
      const mediaRecorder = mediaRecorderRef.current!;

      mediaRecorder.onstop = async () => {
        // Stop all tracks
        streamRef.current?.getTracks().forEach((track) => track.stop());
        streamRef.current = null;

        const audioBlob = new Blob(audioChunksRef.current, {
          type: mediaRecorder.mimeType,
        });
        audioChunksRef.current = [];

        try {
          const audioData = await convertBlobToFloat32Array(audioBlob);
          setState('idle');
          resolve(audioData);
        } catch (error) {
          console.error('Failed to process audio:', error);
          setState('idle');
          resolve(null);
        }
      };

      mediaRecorder.stop();
      mediaRecorderRef.current = null;
    });
  }, [state]);

  const getFrequencyData = useCallback((): Uint8Array | null => {
    if (!analyserRef.current) return null;
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    return dataArray;
  }, []);

  return {
    state,
    startRecording,
    stopRecording,
    getFrequencyData,
  };
}

/**
 * Convert an audio Blob to Float32Array at 16kHz sample rate
 */
async function convertBlobToFloat32Array(blob: Blob): Promise<Float32Array> {
  const arrayBuffer = await blob.arrayBuffer();
  const audioContext = new AudioContext({ sampleRate: 16000 });

  try {
    const audioBuffer = await audioContext.decodeAudioData(arrayBuffer);

    // Get the audio data from the first channel
    const channelData = audioBuffer.getChannelData(0);

    // If the sample rate doesn't match, resample
    if (audioBuffer.sampleRate !== 16000) {
      return resampleAudio(channelData, audioBuffer.sampleRate, 16000);
    }

    return channelData;
  } finally {
    await audioContext.close();
  }
}

/**
 * Resample audio data to a target sample rate using linear interpolation
 */
function resampleAudio(
  audioData: Float32Array,
  originalSampleRate: number,
  targetSampleRate: number
): Float32Array {
  const ratio = originalSampleRate / targetSampleRate;
  const newLength = Math.round(audioData.length / ratio);
  const result = new Float32Array(newLength);

  for (let i = 0; i < newLength; i++) {
    const srcIndex = i * ratio;
    const srcIndexFloor = Math.floor(srcIndex);
    const srcIndexCeil = Math.min(srcIndexFloor + 1, audioData.length - 1);
    const fraction = srcIndex - srcIndexFloor;

    result[i] =
      audioData[srcIndexFloor] * (1 - fraction) +
      audioData[srcIndexCeil] * fraction;
  }

  return result;
}
