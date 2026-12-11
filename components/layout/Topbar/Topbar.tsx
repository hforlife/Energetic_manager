'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { FiBell, FiHelpCircle, FiSun, FiMoon, FiMonitor, FiLogOut } from 'react-icons/fi';
import { Icon } from '@/components/ui/icon';
import { sidebarNavItems } from '@/config/navigation';
import { useTheme } from '@/components/theme-provider';
import { useNotificationsStore } from '@/features/notifications/store/notifications.store';
import { useAuthStore, hasPermission } from '@/features/auth/store/auth.store';
import { useSettingsStore } from '@/features/settings/store/settings.store';
import {
  SETTING_KEYS,
  getSettingString,
} from '@/features/settings/types/setting.types';
import { ContactModal } from '@/components/layout/ContactModal';
import { GlobalSearch } from './GlobalSearch';
import React from 'react';

interface TopbarProps {
  searchPlaceholder?: string;
}

export function Topbar({ searchPlaceholder = 'Rechercher un module...' }: TopbarProps) {
  const pathname = usePathname();
  const { theme, setTheme } = useTheme();
  const unreadCount = useNotificationsStore((s) => s.unreadCount);
  const fetchUnreadCount = useNotificationsStore((s) => s.fetchUnreadCount);
  const current = sidebarNavItems.find(
    (item) => pathname === item.href || pathname.startsWith(`${item.href}/`)
  );
  const currentUser = useAuthStore((s) => s.currentUser);
  const logout = useAuthStore((s) => s.logout);
  const canViewNotifications = hasPermission(currentUser, 'notifications.view');
  const publicSettings = useSettingsStore((s) => s.publicSettings);
  const appName = getSettingString(
    publicSettings,
    SETTING_KEYS.APP_NAME,
    'PGI-EDM'
  );
  const [showContact, setShowContact] = React.useState(false);

  React.useEffect(() => {
    if (!canViewNotifications) return;
    fetchUnreadCount();
    const interval = setInterval(fetchUnreadCount, 30000);
    return () => clearInterval(interval);
  }, [fetchUnreadCount, canViewNotifications]);

  const cycleTheme = () => {
    const order: Array<'light' | 'dark' | 'system'> = ['light', 'dark', 'system'];
    const next = order[(order.indexOf(theme) + 1) % 3];
    setTheme(next);
  };

  const ThemeIcon = theme === 'light' ? FiSun : theme === 'dark' ? FiMoon : FiMonitor;

  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-4 border-b border-border-custom bg-background/60 px-6 py-3 backdrop-blur-xl">
      <div className="flex items-center gap-4 min-w-0">
        <div className="flex items-center gap-2.5 shrink-0 hidden lg:flex">
          <span aria-hidden="true" className="h-2 w-2 rounded-full bg-secondary" />
          <h2 className="text-base font-semibold text-foreground">
            {current?.label ?? appName}
          </h2>
        </div>
        <GlobalSearch placeholder={searchPlaceholder} />
      </div>

      <div className="flex items-center gap-4 shrink-0">
        <button
          onClick={cycleTheme}
          className="text-muted-foreground hover:text-foreground transition-colors"
          title={`Thème: ${theme}`}
          suppressHydrationWarning
        >
          <Icon icon={ThemeIcon} size={20} />
        </button>
        {canViewNotifications && (
          <Link
            href="/notifications"
            className="relative text-muted-foreground hover:text-foreground transition-colors"
            title="Notifications"
          >
            <Icon icon={FiBell} size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1.5 -right-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-secondary px-1 text-[10px] font-bold text-white">
                {unreadCount > 9 ? '9+' : unreadCount}
              </span>
            )}
          </Link>
        )}
        <button
          type="button"
          onClick={() => setShowContact(true)}
          className="text-muted-foreground hover:text-foreground transition-colors"
          title="Contact"
          aria-label="Contact"
        >
          <Icon icon={FiHelpCircle} size={20} />
        </button>
        <div className="flex items-center gap-3 rounded-2xl bg-muted/40 px-3 py-1">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-semibold text-white">
            {currentUser ? (currentUser.name?.[0] ?? 'U') : 'U'}
          </div>
          <div className="leading-tight hidden md:block">
            <p className="text-sm font-medium text-foreground">
              {currentUser ? currentUser.name : 'Utilisateur'}
            </p>
            <p className="text-xs text-muted-foreground">
              {currentUser ? currentUser.roleTitle : 'Non connecté'}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            title="Déconnexion"
            aria-label="Déconnexion"
            className="text-muted-foreground transition-colors hover:text-danger"
          >
            <Icon icon={FiLogOut} size={18} />
          </button>
        </div>
      </div>

      {showContact && <ContactModal onClose={() => setShowContact(false)} />}
    </header>
  );
}
