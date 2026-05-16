import { useCallback, useEffect, useRef, useState } from 'react';

import { useSettings } from '@/components/providers/settings-provider';
import { useTranscriptionHistory } from '@/components/providers/transcription-history-provider';
import type {
  FileProgress,
  InitStep,
  WorkerLoadingMessage,
  WorkerMessage,
} from '@/types/asr';

export function useAsrWorker() {
  const { whisperModel, webGpuEnabled } = useSettings();
  const { addToHistory } = useTranscriptionHistory();

  const [step, setStep] = useState<InitStep>('idle');
  const [error, setError] = useState<string | null>(null);
  const [fileProgress, setFileProgress] = useState<Map<string, FileProgress>>(
    new Map()
  );
  const [transcript, setTranscript] = useState<string | null>(null);
  const [isTranscribing, setIsTranscribing] = useState(false);

  const workerRef = useRef<Worker | null>(null);
  const prevSettingsRef = useRef({ whisperModel, webGpuEnabled });

  // Reset to idle when settings change
  useEffect(() => {
    const prev = prevSettingsRef.current;
    if (
      prev.whisperModel !== whisperModel ||
      prev.webGpuEnabled !== webGpuEnabled
    ) {
      if (workerRef.current) {
        workerRef.current.terminate();
        workerRef.current = null;
      }

      // eslint-disable-next-line react-hooks/set-state-in-effect -- intentional reset when settings change
      setStep('idle');

      setFileProgress(new Map());
      setError(null);
    }
    prevSettingsRef.current = { whisperModel, webGpuEnabled };
  }, [whisperModel, webGpuEnabled]);

  const initialize = useCallback(async () => {
    if (workerRef.current) return;

    setError(null);

    // Step 1: Request microphone permission
    setStep('requesting-mic');
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      // Stop the stream immediately, we just needed permission
      stream.getTracks().forEach((track) => track.stop());
    } catch (err) {
      setStep('error');
      setError(err instanceof Error ? err.message : 'Microphone access denied');
      return;
    }

    // Step 2: Load the model
    setStep('loading-model');

    const worker = new Worker(
      new URL('../workers/asr-worker.ts', import.meta.url),
      { type: 'module' }
    );

    worker.onmessage = (event: MessageEvent<WorkerMessage>) => {
      const message = event.data;

      const progress = (message as WorkerLoadingMessage)?.progress || null;

      if (message.type === 'loading') {
        if (message.status === 'start') {
          setFileProgress(new Map());
        } else if (
          message.status === 'progress' &&
          progress &&
          'file' in progress &&
          'loaded' in progress &&
          'total' in progress &&
          'progress' in progress
        ) {
          setFileProgress((prev) => {
            const next = new Map(prev);
            const fileProgress: FileProgress = {
              file: progress.file,
              loaded: progress.loaded,
              total: progress.total,
              progress: progress.progress,
            };
            next.set(progress.file, fileProgress);
            return next;
          });
        } else if (message.status === 'complete') {
          // Step 3: Compile shaders if WebGPU is enabled
          if (webGpuEnabled) {
            setStep('compiling-shaders');
            worker.postMessage({ type: 'compile-shaders' });
          } else {
            setStep('ready');
          }
        }
      } else if (message.type === 'compiling') {
        if (message.status === 'complete') {
          setStep('ready');
        }
      } else if (message.type === 'transcription') {
        setTranscript((prev) =>
          prev ? `${prev} ${message.result.text}` : message.result.text
        );

        setIsTranscribing(false);

        addToHistory(message.result.text, whisperModel);
      } else if (message.type === 'error') {
        setStep('error');
        setError(message.error);
        setIsTranscribing(false);
      }
    };

    worker.onerror = (err) => {
      setStep('error');
      setError(err.message);
    };

    workerRef.current = worker;

    worker.postMessage({
      type: 'load',
      data: { model: whisperModel, webGpuEnabled },
    });
  }, [whisperModel, webGpuEnabled, addToHistory]);

  const transcribe = useCallback((audioData: Float32Array) => {
    if (!workerRef.current) return;

    setIsTranscribing(true);
    workerRef.current.postMessage({
      type: 'transcribe',
      data: { audio: audioData },
    });
  }, []);

  const clearTranscript = useCallback(() => {
    setTranscript(null);
  }, []);

  const updateTranscript = useCallback((text: string) => {
    setTranscript(text);
  }, []);

  return {
    step,
    error,
    fileProgress,
    transcript,
    isTranscribing,
    initialize,
    transcribe,
    clearTranscript,
    updateTranscript,
  };
}
