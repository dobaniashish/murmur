import { AppContent } from './components/app-content';
import { AppLayout } from './components/app-layout';
import { NavigationProvider } from './components/providers/navigation-provider';

export function App() {
  return (
    <NavigationProvider>
      <AppLayout>
        <AppContent />
      </AppLayout>
    </NavigationProvider>
  );
}

export default App;
