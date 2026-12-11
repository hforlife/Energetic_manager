import { Sidebar } from '@/components/layout/Sidebar';
import { Topbar } from '@/components/layout/Topbar';
import { RequireAuth } from '@/components/layout/RequireAuth';
import { RequirePageAccess } from '@/components/layout/RequirePageAccess';

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <RequireAuth>
      <div className="app-layout">
        <Sidebar />
        <div className="main-container">
          <Topbar />
          <main className="main-content">
            <RequirePageAccess>{children}</RequirePageAccess>
          </main>
        </div>
      </div>
    </RequireAuth>
  );
}