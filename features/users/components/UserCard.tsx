'use client';

import React from 'react';
import { FiMail, FiPhone } from 'react-icons/fi';
import { MdEdit } from 'react-icons/md';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import type { UserWithRoles } from '../types/user.types';

interface UserCardProps {
  user: UserWithRoles;
  onEditUser?: (user: UserWithRoles) => void;
}

const statusConfig = {
  ACTIVE: { label: 'Actif', className: 'bg-status-active-bg text-status-active-fg' },
  INACTIVE: { label: 'Inactif', className: 'bg-muted text-muted-foreground' },
  SUSPENDED: { label: 'Suspendu', className: 'bg-status-urgent-bg text-status-urgent-fg' },
} as const;

export function UserCard({ user, onEditUser }: UserCardProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const canEdit = hasModulePermission(currentUser, 'users', 'edit');
  const fullName = `${user.first_name} ${user.last_name}`;
  const primaryRole = user.roles?.[0]?.name ?? '—';
  const status = statusConfig[user.status] ?? statusConfig.ACTIVE;

  return (
    <div className="glass-card group relative">
      {onEditUser && canEdit && (
        <button
          type="button"
          onClick={() => onEditUser(user)}
          className="absolute top-3 right-3 p-1.5 rounded-lg bg-muted hover:bg-secondary/15 text-muted-foreground hover:text-secondary transition-colors opacity-0 group-hover:opacity-100"
          title="Modifier"
        >
          <MdEdit className="text-sm" />
        </button>
      )}

      <div className="flex items-center gap-3 mb-3">
        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-secondary/10 text-secondary font-bold text-lg">
          {user.first_name.charAt(0)}
        </div>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">{fullName}</p>
          <p className="text-xs text-muted-foreground truncate">{user.employee_code}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-1.5 mb-3">
        {user.roles.map((role) => (
          <span
            key={role.id}
            className="inline-block rounded-full bg-secondary/10 px-2 py-0.5 text-[10px] font-semibold text-secondary"
          >
            {role.name}
          </span>
        ))}
      </div>

      <span className={`inline-block rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${status.className}`}>
        {status.label}
      </span>

      <div className="mt-3 pt-3 border-t border-border-custom text-xs text-muted-foreground space-y-1.5">
        <div className="flex items-center gap-1.5 truncate">
          <FiMail className="h-3 w-3 shrink-0" />
          <span className="truncate">{user.email}</span>
        </div>
        {user.phone && (
          <div className="flex items-center gap-1.5">
            <FiPhone className="h-3 w-3 shrink-0" />
            <span>{user.phone}</span>
          </div>
        )}
      </div>
    </div>
  );
}
