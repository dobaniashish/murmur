import {
  Progress,
  ProgressLabel,
  ProgressValue,
} from '@/components/ui/progress';
import { Spinner } from '@/components/ui/spinner';

import type { FileProgress } from '@/types/asr';

type LoadingProgressProps = {
  fileProgress: Map<string, FileProgress>;
};

export function LoadingProgress({ fileProgress }: LoadingProgressProps) {
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <p className="text-muted-foreground flex items-center gap-2 text-center">
        <Spinner /> Loading model...
      </p>
      {Array.from(fileProgress.values()).map((progress) => (
        <Progress key={progress.file} value={progress.progress}>
          <ProgressLabel className="text-muted-foreground min-w-0 flex-1 truncate font-mono text-xs">
            {progress.file}
          </ProgressLabel>
          <ProgressValue className="text-xs" />
        </Progress>
      ))}
    </div>
  );
}
