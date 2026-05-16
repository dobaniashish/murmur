import { useCallback } from 'react';

import {
  IdleCard,
  LoadingProgress,
  StatusMessage,
  TranscriptionPanel,
} from '@/components/home';
import { useSettings } from '@/components/providers/settings-provider';
import { useAsrWorker } from '@/hooks/use-asr-worker';
import { useAudioRecorder } from '@/hooks/use-audio-recorder';
import { useChaosAnimation } from '@/hooks/use-chaos-animation';
import { usePushToTalkShortcut } from '@/hooks/use-push-to-talk-shortcut';

export function HomePage() {
  const { whisperModel, webGpuEnabled } = useSettings();

  const {
    step,
    error,
    fileProgress,
    transcript,
    isTranscribing,
    initialize,
    transcribe,
    clearTranscript,
  } = useAsrWorker();

  const {
    state: recordingState,
    startRecording,
    stopRecording,
    getFrequencyData,
  } = useAudioRecorder();

  const { chaos, resetChaos } = useChaosAnimation({
    recordingState,
    getFrequencyData,
  });

  const handlePressStart = useCallback(() => {
    startRecording();
  }, [startRecording]);

  const handlePressEnd = useCallback(async () => {
    resetChaos();
    const audioData = await stopRecording();
    if (audioData) {
      transcribe(audioData);
    }
  }, [stopRecording, resetChaos, transcribe]);

  // Enable Ctrl+Space keyboard shortcut for push-to-talk
  usePushToTalkShortcut({
    onPressStart: handlePressStart,
    onPressEnd: handlePressEnd,
    enabled: step === 'ready' && !isTranscribing,
  });

  return (
    <div className="h-full gap-4 p-8">
      {step === 'idle' && (
        <div className="flex h-full flex-col items-center justify-center">
          <IdleCard
            whisperModel={whisperModel}
            webGpuEnabled={webGpuEnabled}
            onGetStarted={initialize}
          />
        </div>
      )}

      {step === 'requesting-mic' && (
        <div className="flex h-full flex-col items-center justify-center">
          <StatusMessage
            variant="loading"
            message="Requesting microphone permission..."
          />
        </div>
      )}

      {step === 'loading-model' && (
        <div className="flex h-full flex-col items-center justify-center">
          <LoadingProgress fileProgress={fileProgress} />
        </div>
      )}

      {step === 'compiling-shaders' && (
        <div className="flex h-full flex-col items-center justify-center">
          <StatusMessage variant="loading" message="Compiling shaders..." />
        </div>
      )}

      {step === 'ready' && (
        <TranscriptionPanel
          whisperModel={whisperModel}
          chaos={chaos}
          recordingState={recordingState}
          isTranscribing={isTranscribing}
          transcript={transcript}
          onPressStart={handlePressStart}
          onPressEnd={handlePressEnd}
          onClearTranscript={clearTranscript}
        />
      )}

      {step === 'error' && (
        <div className="flex h-full flex-col items-center justify-center">
          <StatusMessage variant="error" message={error || 'Unknown error'} />
        </div>
      )}
    </div>
  );
}
