import { Toaster } from '@/components/ui/sonner';

import { AppHeader } from './app-header';
import { AppSidebar } from './app-sidebar';
import { SettingsProvider } from './providers/settings-provider';
import { ThemeProvider } from './providers/theme-provider';
import { TranscriptionHistoryProvider } from './providers/transcription-history-provider';
import { SidebarInset, SidebarProvider } from './ui/sidebar';

export function AppLayout({ children }: { children?: React.ReactNode }) {
  return (
    <SettingsProvider>
      <TranscriptionHistoryProvider>
        <ThemeProvider defaultTheme="dark">
          <SidebarProvider>
            {/* Sidebar */}
            <AppSidebar />

            {/* Content wrapper */}
            <SidebarInset>
              {/* Header */}
              <AppHeader />

              {/* Main content */}
              <main className="h-full p-4">{children}</main>

              {/* Footer */}
              <footer className="flex h-16 shrink-0 items-center gap-2 border-t px-4">
                <span className="text-muted-foreground/80 text-xs">
                  Powered by{' '}
                  <a
                    href="https://huggingface.co/docs/transformers.js/en/indexTransformers.js"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    Transformers.js
                  </a>{' '}
                  &amp;{' '}
                  <a
                    href="https://onnxruntime.ai/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline"
                  >
                    ONNX Runtime
                  </a>
                </span>
              </footer>
            </SidebarInset>
          </SidebarProvider>

          {/* Toaster */}
          <Toaster position="top-right" />
        </ThemeProvider>
      </TranscriptionHistoryProvider>
    </SettingsProvider>
  );
}
