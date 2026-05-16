import {
  ArrowLeft02Icon,
  Clock01Icon,
  Copy01Icon,
  Delete02Icon,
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
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
} from '@/components/ui/card';

import { useNavigation } from '@/components/providers/navigation-provider';
import { useTranscriptionHistory } from '@/components/providers/transcription-history-provider';

function formatDate(timestamp: number): string {
  return new Intl.DateTimeFormat('en-US', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(timestamp));
}

export function HistoryPage() {
  const { history, removeFromHistory, clearHistory } =
    useTranscriptionHistory();
  const { setCurrentPage } = useNavigation();

  const [clearAllOpen, setClearAllOpen] = useState(false);
  const [deleteItemId, setDeleteItemId] = useState<string | null>(null);

  return (
    <div className="mx-auto flex h-full max-w-3xl flex-col gap-4 px-4 py-8">
      <button
        type="button"
        onClick={() => setCurrentPage('home')}
        className="text-muted-foreground hover:text-foreground flex w-fit cursor-pointer items-center gap-1.5 text-sm transition-colors"
      >
        <HugeiconsIcon
          icon={ArrowLeft02Icon}
          strokeWidth={2}
          className="size-4"
        />
        Home
      </button>
      {history.length === 0 ? (
        <>
          <div className="flex h-full max-w-3xl flex-col items-center justify-center">
            <div className="border-border bg-muted mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border">
              <HugeiconsIcon icon={Clock01Icon} strokeWidth={2} />
            </div>
            <h3 className="text-lg font-medium text-zinc-300">
              No History Yet
            </h3>
            <p className="text-muted-foreground mt-2 text-sm">
              Your transcriptions will appear here.
            </p>
          </div>
        </>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h1 className="text-2xl font-bold">History</h1>
            {history.length > 0 && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setClearAllOpen(true)}
              >
                <HugeiconsIcon
                  icon={Delete02Icon}
                  strokeWidth={2}
                  className="mr-1 h-4 w-4"
                />
                Clear All
              </Button>
            )}
          </div>
          <div className="flex flex-col gap-3">
            {history.map((item) => (
              <Card key={item.id}>
                <CardHeader className="gap-0">
                  <div className="flex items-center justify-between gap-2">
                    <div className="min-w-0 flex-1">
                      <CardDescription className="text-xs">
                        {formatDate(item.createdAt)} &middot; {item.model}
                      </CardDescription>
                    </div>
                    <div className="flex gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => navigator.clipboard.writeText(item.text)}
                      >
                        <HugeiconsIcon
                          icon={Copy01Icon}
                          strokeWidth={2}
                          className="h-3.5 w-3.5"
                        />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-7 w-7"
                        onClick={() => setDeleteItemId(item.id)}
                      >
                        <HugeiconsIcon
                          icon={Delete02Icon}
                          strokeWidth={2}
                          className="h-3.5 w-3.5"
                        />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  {item.text ? (
                    <p className="text-sm whitespace-pre-wrap">{item.text}</p>
                  ) : (
                    <p className="text-muted-foreground text-sm italic">
                      {'{BLANK AUDIO}'}
                    </p>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        </>
      )}

      {/* Clear All Confirmation Dialog */}
      <AlertDialog open={clearAllOpen} onOpenChange={setClearAllOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Clear All History</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete all transcription history? This
              action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              variant="destructive"
              onClick={() => {
                clearHistory();
                setClearAllOpen(false);
              }}
            >
              Delete All
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Delete Single Item Confirmation Dialog */}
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
