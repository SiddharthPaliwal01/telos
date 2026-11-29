import { Suspense } from 'react';
import { Brand } from '@/components/layout/Brand';
import { SidebarNav } from '@/components/layout/SidebarNav';
import { TabBar } from '@/components/layout/TabBar';
import { ThemeToggle } from '@/components/layout/ThemeToggle';
import { TopbarTitle } from '@/components/layout/TopbarTitle';
import { UserChip } from '@/components/layout/UserChip';
import { Icon } from '@/components/ui/Icon';
import { ToastProvider } from '@/components/ui/Toast';

/** Frame for every signed-in page: sidebar (desktop), top bar + tab bar (phone), footer. */
export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <ToastProvider>
      <div className="shell">
        <aside className="sidebar" aria-label="Sidebar">
          <Brand />
          <SidebarNav />
          <div className="sidebar-foot">
            <Suspense fallback={<div className="skeleton" />}>
              <UserChip />
            </Suspense>
            <div className="spread">
              <span className="small muted">Theme</span>
              <ThemeToggle />
            </div>
            <p className="privacy">
              <Icon name="lock" />
              <span>Only you can see your data.</span>
            </p>
          </div>
        </aside>

        <div className="content">
          <header className="topbar">
            <Brand title={<TopbarTitle />} />
            <ThemeToggle className="ghost" />
          </header>
          <main id="main" tabIndex={-1}>
            {children}
          </main>
          <footer className="site-foot">
            <span>Career Hub · personal edition</span>
            <span>Always confirm dates and eligibility on the official site.</span>
          </footer>
        </div>
      </div>
      <TabBar />
    </ToastProvider>
  );
}
