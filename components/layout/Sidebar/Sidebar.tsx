'use client';

import { sidebarNavItems } from '@/config/navigation';
import { useAuthStore, hasPermission } from '@/features/auth/store/auth.store';
import { SidebarNavLink } from './SidebarNavLink';
import { AppLogo } from '../app-logo';

const SYSTEM_SECTION = 'Système';

export function Sidebar() {
  const currentUser = useAuthStore((s) => s.currentUser);

  const visibleItems = sidebarNavItems.filter(
    (item) => !item.permission || hasPermission(currentUser, item.permission)
  );
  const systemItems = visibleItems.filter((item) => item.section === SYSTEM_SECTION);
  const navItems = visibleItems.filter((item) => item.section !== SYSTEM_SECTION);
  const sections = Array.from(
    new Set(navItems.map((item) => item.section).filter(Boolean) as string[])
  );

  return (
    <aside className="sidebar">
      <div className="flex items-center justify-center px-4 pt-5 pb-4">
        <AppLogo />
      </div>

      <nav className="flex-1 space-y-3 overflow-y-auto px-3">
        {sections.map((section) => (
          <div key={section} className="space-y-1">
            <p className="px-4 pb-1 pt-2 text-[10px] font-bold uppercase tracking-wider text-sidebar-fg/50">
              {section}
            </p>
            {navItems
              .filter((item) => item.section === section)
              .map((item) => (
                <SidebarNavLink key={item.href} {...item} />
              ))}
          </div>
        ))}
      </nav>

      {systemItems.length > 0 && (
        <div className="mt-2 space-y-1 border-t border-white/10 px-3 py-3">
          <p className="block px-4 pb-1 text-[10px] font-bold uppercase tracking-wider text-sidebar-fg/50">
            {systemItems[0]?.section}
          </p>
          {systemItems.map((item) => (
            <SidebarNavLink key={item.href} {...item} />
          ))}
        </div>
      )}
    </aside>
  );
}