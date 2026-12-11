'use client';

import React from 'react';
import { FiUsers } from 'react-icons/fi';
import { UserCard } from './UserCard';
import type { UserWithRoles } from '../types/user.types';

interface UserCardsListProps {
  users: UserWithRoles[];
  onEditUser?: (user: UserWithRoles) => void;
}

export function UserCardsList({ users, onEditUser }: UserCardsListProps) {
  if (users.length === 0) {
    return (
      <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
        <FiUsers className="h-10 w-10 text-muted-foreground/40 mb-3" />
        <p className="text-sm text-muted-foreground">Aucun utilisateur trouvé</p>
        <p className="text-xs text-muted-foreground/60 mt-1">
          Cliquez sur &quot;Nouvel Utilisateur&quot; pour ajouter un compte.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
      {users.map((user) => (
        <UserCard key={user.id} user={user} onEditUser={onEditUser} />
      ))}
    </div>
  );
}
