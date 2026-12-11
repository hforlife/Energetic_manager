'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils/cn';
import { Icon } from '@/components/ui/icon';
import type { SidebarNavItem } from './Sidebar.types';

export function SidebarNavLink({ label, href, icon }: SidebarNavItem) {
  const pathname = usePathname();
  const isActive = pathname === href || pathname.startsWith(`${href}/`);

  return (
    <Link
      href={href}
      className={cn(
        'relative flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors',
        isActive
          ? 'bg-sidebar-active text-white font-semibold shadow-md'
          : 'text-slate-300 hover:text-white hover:bg-white/10'
      )}
    >
      {isActive && (
        <span
          aria-hidden="true"
          className="absolute left-0 top-1/2 h-5 w-1 -translate-y-1/2 rounded-r-full bg-success"
        />
      )}
      <Icon icon={icon} size={18} />
      <span>{label}</span>
    </Link>
  );
}