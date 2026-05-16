import {
  AiVoiceGeneratorIcon,
  ArrowRight02Icon,
  CpuIcon,
  GpuIcon,
} from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

import { Button } from '@/components/ui/button';

import { useNavigation } from '@/components/providers/navigation-provider';
import { WHISPER_MODELS } from '@/components/providers/settings-provider';

import { cn } from '@/lib/utils';

type IdleCardProps = {
  whisperModel: string;
  webGpuEnabled: boolean;
  onGetStarted: () => void;
};

export function IdleCard({
  whisperModel,
  webGpuEnabled,
  onGetStarted,
}: IdleCardProps) {
  const modelSize = WHISPER_MODELS.find((m) => m.id === whisperModel)?.size;
  const { setCurrentPage } = useNavigation();
  const openSettings = () => setCurrentPage('settings');

  return (
    <>
      <div className="bg-primary/10 pointer-events-none absolute top-1/2 left-1/2 h-150 w-150 max-w-full -translate-x-1/2 -translate-y-1/2 rounded-full blur-[120px]"></div>

      <div className="relative z-10 flex flex-col items-center justify-center text-center">
        <h1 className="mb-6 flex items-center gap-2 text-3xl font-bold tracking-tight">
          <HugeiconsIcon
            icon={AiVoiceGeneratorIcon}
            strokeWidth={2}
            color="currentColor"
            className="size-12"
          />
          <span>Murmur.</span>
        </h1>

        <p className="text-muted-foreground mt-2 mb-8 block w-100 max-w-full text-xl leading-relaxed font-medium">
          Private, real-time, and running entirely on your device using WebGPU.
        </p>

        <div className="mb-12 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={openSettings}
            aria-label="Change model in Settings"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 font-mono text-xs text-zinc-400 backdrop-blur-sm transition-colors hover:border-zinc-600 hover:text-zinc-200"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.5)]"></span>
            <HugeiconsIcon icon={CpuIcon} strokeWidth={2} className="size-3" />{' '}
            <span className="text-xs">{whisperModel}</span>
          </button>

          <button
            type="button"
            onClick={openSettings}
            aria-label="Toggle WebGPU in Settings"
            className="flex cursor-pointer items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/80 px-3 py-1.5 font-mono text-xs text-zinc-400 backdrop-blur-sm transition-colors hover:border-zinc-600 hover:text-zinc-200"
          >
            <span
              className={cn(
                'h-1.5 w-1.5 rounded-full shadow-[0_0_8px_rgba(16,185,129,0.5)]',
                webGpuEnabled ? 'bg-emerald-500' : 'bg-red-500'
              )}
            ></span>
            <HugeiconsIcon icon={GpuIcon} strokeWidth={2} className="size-3" />
            <span className="text-xs">
              WebGPU: {webGpuEnabled ? 'Enabled' : 'Disabled'}
            </span>
          </button>
        </div>

        <Button
          onClick={onGetStarted}
          className="hover:bg-primary group mt-2 h-14 px-6 text-lg transition-all duration-200 hover:scale-110"
        >
          Get Started{' '}
          <HugeiconsIcon
            icon={ArrowRight02Icon}
            strokeWidth={2}
            className="size-4 transition-all duration-200 group-hover:translate-x-1"
          />
        </Button>

        <p className="text-muted-foreground mt-4 text-xs">
          First time: downloads the model
          {modelSize ? ` (${modelSize})` : ''}. Runs locally after that.
        </p>
      </div>
    </>
  );
}
