import { Outlet } from 'react-router-dom';
import { SettingsSheetProvider } from './SettingsSheet.tsx';
import { TabBar } from './TabBar.tsx';
import { UpdateBanner } from './UpdateBanner.tsx';

export function Layout() {
  return (
    <SettingsSheetProvider>
      <div className="app">
        <UpdateBanner />
        <Outlet />
        <TabBar />
      </div>
    </SettingsSheetProvider>
  );
}
