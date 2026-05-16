import { Mic01Icon, StopIcon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

import type { RecordingState } from '@/hooks/use-audio-recorder';
import { cn } from '@/lib/utils';

type PushToTalkButtonProps = {
  state: RecordingState;
  onPressStart: () => void;
  onPressEnd: () => void;
};

export function PushToTalkButton({
  state,
  onPressStart,
  onPressEnd,
}: PushToTalkButtonProps) {
  const isRecording = state === 'recording';
  const isProcessing = state === 'processing';
  const isDisabled = isProcessing;

  const handleMouseDown = () => {
    if (!isDisabled) {
      onPressStart();
    }
  };

  const handleMouseUp = () => {
    if (isRecording) {
      onPressEnd();
    }
  };

  const handleMouseLeave = () => {
    if (isRecording) {
      onPressEnd();
    }
  };

  const handleTouchStart = (e: React.TouchEvent) => {
    e.preventDefault();
    if (!isDisabled) {
      onPressStart();
    }
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    e.preventDefault();
    if (isRecording) {
      onPressEnd();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4">
      <button
        type="button"
        disabled={isDisabled}
        onMouseDown={handleMouseDown}
        onMouseUp={handleMouseUp}
        onMouseLeave={handleMouseLeave}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
        className={cn(
          'relative flex size-24 cursor-pointer items-center justify-center rounded-full transition-all duration-200',
          'focus:outline-none focus-visible:ring-2 focus-visible:ring-offset-2',
          isRecording && [
            'bg-red-500 text-white shadow-lg shadow-red-500/50',
            'scale-110',
          ],
          isProcessing && [
            'bg-muted text-muted-foreground cursor-wait',
            'animate-pulse',
          ],
          !isRecording &&
            !isProcessing && [
              'bg-primary text-primary-foreground',
              'hover:bg-primary/90 hover:shadow-lg',
              'active:scale-95',
            ]
        )}
      >
        {isRecording && (
          <span className="absolute inset-0 animate-ping rounded-full bg-red-500 opacity-30" />
        )}
        <HugeiconsIcon
          icon={isRecording ? StopIcon : Mic01Icon}
          strokeWidth={2}
          className="relative size-10"
        />
      </button>
      <p className="text-muted-foreground text-sm">
        {isRecording && 'Release to stop'}
        {isProcessing && 'Processing...'}
        {!isRecording && !isProcessing && 'Hold to talk'}
      </p>
    </div>
  );
}
