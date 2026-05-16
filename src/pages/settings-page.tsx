import { ArrowLeft02Icon, Tick01Icon } from '@hugeicons/core-free-icons';
import { HugeiconsIcon } from '@hugeicons/react';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';

import { useNavigation } from '@/components/providers/navigation-provider';
import {
  WHISPER_MODELS,
  type WhisperModel,
  useSettings,
} from '@/components/providers/settings-provider';
import { cn } from '@/lib/utils';

export function SettingsPage() {
  const {
    whisperModel,
    webGpuEnabled,
    webGpuSupported,
    isFirefox,
    setWhisperModel,
    setWebGpuEnabled,
  } = useSettings();
  const { setCurrentPage } = useNavigation();

  return (
    <div className="mx-auto flex max-w-3xl flex-col gap-4 px-4 py-8">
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
      <h1 className="text-2xl font-bold">Settings</h1>

      {/* Model Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Transcription Model</CardTitle>
          <CardDescription>
            Choose the Whisper model for speech-to-text transcription. Larger
            models are more accurate but slower and use more memory.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {WHISPER_MODELS.map((model) => {
            const isSelected = whisperModel === model.id;
            return (
              <button
                key={model.id}
                type="button"
                onClick={() => setWhisperModel(model.id as WhisperModel)}
                className={cn(
                  'flex w-full items-center justify-between rounded-lg border p-4 text-left transition-colors',
                  isSelected
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/50'
                )}
              >
                <div className="flex flex-col gap-0.5">
                  <div className="flex items-center gap-2">
                    <span
                      className={cn(
                        'font-medium',
                        isSelected && 'text-primary'
                      )}
                    >
                      {model.name}
                    </span>
                    <span className="text-muted-foreground text-sm">
                      {model.size}
                    </span>
                  </div>
                  <span className="text-muted-foreground text-sm">
                    {model.description}
                  </span>
                </div>
                {isSelected && (
                  <HugeiconsIcon
                    icon={Tick01Icon}
                    strokeWidth={2}
                    className="text-primary h-5 w-5"
                  />
                )}
              </button>
            );
          })}
        </CardContent>
      </Card>

      {/* Performance Settings */}
      <Card>
        <CardHeader>
          <CardTitle>Performance</CardTitle>
          <CardDescription>
            Configure hardware acceleration options.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="border-border flex items-center justify-between rounded-lg border p-4">
            <div className="space-y-1">
              <Label htmlFor="webgpu-toggle">WebGPU Acceleration</Label>
              <p className="text-muted-foreground text-sm">
                {webGpuSupported
                  ? 'Use GPU for faster transcription processing.'
                  : 'WebGPU is not supported in your browser.'}
              </p>

              {webGpuSupported && isFirefox && (
                <p className="text-destructive text-xs">
                  WebGPU support in Firefox is experimental and may fail to load
                  models. Chrome or Edge is recommended.
                </p>
              )}
            </div>
            <Switch
              id="webgpu-toggle"
              checked={webGpuEnabled}
              onCheckedChange={setWebGpuEnabled}
              disabled={!webGpuSupported}
            />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
