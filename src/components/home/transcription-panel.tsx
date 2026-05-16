import {
  Copy01Icon,
  CpuIcon,
  Delete02Icon,
  PlusSignIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';
import { useState } from 'react';

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '@/components/ui/button';

import ElectricBorder from '@/components/electric-border';
import { useNavigation } from '@/components/providers/navigation-provider';
import { useTranscriptionHistory } from '@/components/providers/transcription-history-provider';
import { PushToTalkButton } from '@/components/push-to-talk-button';
import type { RecordingState } from '@/hooks/use-audio-recorder';

type TranscriptionPanelProps = {
  whisperModel: string;
  chaos: number;
  recordingState: RecordingState;
  isTranscribing: boolean;
  transcript: string | null;
  onPressStart: () => void;
  onPressEnd: () => void;
  onClearTranscript: () => void;
};

export function TranscriptionPanel({
  whisperModel,
  chaos,
  recordingState,
  isTranscribing,
  transcript,
  onPressStart,
  onPressEnd,
  onClearTranscript,
}: TranscriptionPanelProps) {
  const { setCurrentPage } = useNavigation();
  const { history, removeFromHistory } = useTranscriptionHistory();

  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  return (
    <div className="flex flex-col items-center gap-6">
      <ElectricBorder color="#15ba81" speed={1} chaos={chaos} borderRadius={16}>
        <div className="rounded-inherit flex w-100 max-w-full flex-col items-center gap-6 p-6 pt-10">
          <PushToTalkButton
            state={isTranscribing ? 'processing' : recordingState}
            onPressStart={onPressStart}
            onPressEnd={onPressEnd}
          />

          <div className="flex w-fit items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 font-mono text-xs text-zinc-400 backdrop-blur-sm">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
            <HugeiconsIcon icon={CpuIcon} strokeWidth={2} className="size-3" />{' '}
            <span className="text-xs">{whisperModel}</span>
          </div>
        </div>
      </ElectricBorder>

      <fieldset className="w-full max-w-md rounded-xl border border-zinc-800 bg-zinc-900/50 px-4 pt-2 pb-4">
        <legend className="px-2 text-[10px] font-semibold tracking-wider text-zinc-500">
          TRANSCRIPT
        </legend>
        <p className="min-h-15 text-sm leading-relaxed text-zinc-300">
          {transcript || (
            <span className="text-zinc-500">
              Transcript will appear here...
            </span>
          )}
        </p>
        <div className="mt-3 flex gap-2">
          <Button
            variant="outline"
            size="sm"
            className="h-8 border-zinc-700 bg-zinc-800/50 text-xs text-zinc-300 hover:bg-zinc-700"
            onClick={() => {
              if (transcript) {
                navigator.clipboard.writeText(transcript);
              }
            }}
            disabled={!transcript}
          >
            <HugeiconsIcon
              icon={Copy01Icon}
              strokeWidth={2}
              className="mr-1.5 h-3.5 w-3.5"
            />
            Copy
          </Button>
          <Button
            variant="outline"
            size="sm"
            className="h-8 border-zinc-700 bg-zinc-800/50 text-xs text-zinc-300 hover:bg-zinc-700"
            onClick={onClearTranscript}
            disabled={!transcript}
          >
            <HugeiconsIcon
              icon={PlusSignIcon}
              strokeWidth={2}
              className="mr-1.5 h-3.5 w-3.5"
            />
            New
          </Button>
        </div>
      </fieldset>

      {history.length > 0 && (
        <fieldset className="w-full max-w-md rounded-xl border border-zinc-800 bg-transparent px-4 pt-2 pb-4">
          <legend className="px-2 text-[10px] font-semibold tracking-wider text-zinc-500">
            RECENT ACTIVITY
          </legend>
          <div className="space-y-3">
            {history.slice(0, 3).map((item) => (
              <div
                key={item.id}
                className="flex w-full flex-col gap-1 rounded-lg border border-zinc-800 bg-zinc-900/50 p-3 text-left transition-colors hover:bg-zinc-800/50"
              >
                <div className="flex w-full items-start justify-between gap-3">
                  <p className="line-clamp-2 flex-1 text-sm leading-relaxed text-zinc-300">
                    {item.text}
                  </p>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-700 hover:text-zinc-300"
                      onClick={() => navigator.clipboard.writeText(item.text)}
                      title="Copy to clipboard"
                    >
                      <HugeiconsIcon
                        icon={Copy01Icon}
                        strokeWidth={2}
                        className="h-3.5 w-3.5"
                      />
                    </button>
                    <button
                      className="rounded p-1 text-zinc-500 transition-colors hover:bg-zinc-700 hover:text-red-400"
                      title="Delete"
                      onClick={() => setDeleteItemId(item.id)}
                    >
                      <HugeiconsIcon
                        icon={Delete02Icon}
                        strokeWidth={2}
                        className="h-3.5 w-3.5"
                      />
                    </button>
                    <span className="ml-1 font-mono text-xs text-zinc-500">
                      {new Date(item.createdAt).toLocaleTimeString('en-US', {
                        hour: '2-digit',
                        minute: '2-digit',
                        hour12: true,
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))}
          </div>
          {history.length > 3 && (
            <Button
              variant="ghost"
              size="sm"
              className="mt-3 w-full text-zinc-400 hover:text-zinc-300"
              onClick={() => setCurrentPage('history')}
            >
              View all
            </Button>
          )}
        </fieldset>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog
        open={deleteItemId !== null}
        onOpenChange={(open) => {
          if (!open) setDeleteItemId(null);
        }}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Transcription</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this transcription? This action
              cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                if (deleteItemId) {
                  removeFromHistory(deleteItemId);
                }
                setDeleteItemId(null);
              }}
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
