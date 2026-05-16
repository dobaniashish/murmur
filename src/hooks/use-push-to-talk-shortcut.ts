import { useCallback, useEffect, useRef } from 'react';

interface UsePushToTalkShortcutOptions {
  onPressStart: () => void;
  onPressEnd: () => void;
  enabled?: boolean;
}

/**
 * Hook that enables Ctrl+Space keyboard shortcut for push-to-talk functionality.
 * - Pressing Ctrl+Space starts recording
 * - Releasing either key stops recording
 * - Handles edge cases like key repeat, window blur, and input focus
 */
export function usePushToTalkShortcut({
  onPressStart,
  onPressEnd,
  enabled = true,
}: UsePushToTalkShortcutOptions) {
  const isRecordingRef = useRef(false);

  const stopRecording = useCallback(() => {
    if (isRecordingRef.current) {
      isRecordingRef.current = false;
      onPressEnd();
    }
  }, [onPressEnd]);

  useEffect(() => {
    if (!enabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      // Ignore if typing in an input field
      const target = event.target as HTMLElement;
      if (
        target.tagName === 'INPUT' ||
        target.tagName === 'TEXTAREA' ||
        target.isContentEditable
      ) {
        return;
      }

      // Check for Ctrl+Space
      if (event.ctrlKey && event.code === 'Space') {
        // Prevent default browser behavior (e.g., opening window menu)
        event.preventDefault();

        // Ignore key repeat - only start once
        if (event.repeat) return;

        if (!isRecordingRef.current) {
          isRecordingRef.current = true;
          onPressStart();
        }
      }
    };

    const handleKeyUp = (event: KeyboardEvent) => {
      // Stop recording when Ctrl or Space is released
      if (
        isRecordingRef.current &&
        (event.code === 'Space' || event.key === 'Control')
      ) {
        stopRecording();
      }
    };

    const handleBlur = () => {
      // Stop recording if window loses focus
      stopRecording();
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    window.addEventListener('blur', handleBlur);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
      window.removeEventListener('blur', handleBlur);
    };
  }, [enabled, onPressStart, stopRecording]);

  return {
    isRecording: isRecordingRef.current,
  };
}
