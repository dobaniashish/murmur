import { ModeToggle } from './mode-toggle';
import { SidebarTrigger } from './ui/sidebar';

export function AppHeader() {
  return (
    <header className="flex h-16 shrink-0 items-center gap-2 border-b px-4">
      <SidebarTrigger className="-ml-1" />
      <div className="ml-auto">
        <ModeToggle />
      </div>
    </header>
  );
}
