import { Activity } from 'react';

import { useNavigation } from '@/components/providers/navigation-provider';
import { HistoryPage } from '@/pages/history-page';
import { HomePage } from '@/pages/home-page';
import { SettingsPage } from '@/pages/settings-page';

export function AppContent() {
  const { currentPage } = useNavigation();

  return (
    <>
      <Activity mode={currentPage === 'home' ? 'visible' : 'hidden'}>
        <HomePage />
      </Activity>
      <Activity mode={currentPage === 'history' ? 'visible' : 'hidden'}>
        <HistoryPage />
      </Activity>
      <Activity mode={currentPage === 'settings' ? 'visible' : 'hidden'}>
        <SettingsPage />
      </Activity>
    </>
  );
}
