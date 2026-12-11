'use client';

import * as React from 'react';
import { FiPlus, FiUsers, FiSearch } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUsersStore } from '../store/user.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { UserCardsList } from './UserCardsListe';
import { UserFormModal } from './UserFormeModal';
import { UserDeleteDialog } from './UserDeleteDialog';
import type { UserWithRoles, CreateUserPayload, UpdateUserPayload } from '../types/user.types';

export function UsersView() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const users = useUsersStore((s) => s.users);
  const roles = useUsersStore((s) => s.roles);
  const isLoading = useUsersStore((s) => s.isLoading);
  const fetchUsers = useUsersStore((s) => s.fetchUsers);
  const fetchRoles = useUsersStore((s) => s.fetchRoles);
  const createUser = useUsersStore((s) => s.createUser);
  const updateUser = useUsersStore((s) => s.updateUser);
  const deleteUser = useUsersStore((s) => s.deleteUser);

  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<UserWithRoles | null>(null);
  const [userToDelete, setUserToDelete] = React.useState<UserWithRoles | null>(null);
  const [search, setSearch] = React.useState('');

  React.useEffect(() => {
    if (users.length === 0) fetchUsers();
    if (roles.length === 0) fetchRoles();
  }, [users.length, roles.length, fetchUsers, fetchRoles]);

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (user: UserWithRoles) => {
    setEditing(user);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateUserPayload | UpdateUserPayload) => {
    if (editing) {
      await updateUser(editing.id, payload as UpdateUserPayload);
    } else {
      await createUser(payload as CreateUserPayload);
    }
    closeForm();
  };

  const handleConfirmDelete = async () => {
    if (!userToDelete) return;
    try {
      await deleteUser(userToDelete.id);
    } finally {
      setUserToDelete(null);
    }
  };

  const canView = hasModulePermission(currentUser, 'users', 'view');
  const canCreate = hasModulePermission(currentUser, 'users', 'create');

  if (!canView) {
    return (
      <div className="space-y-5">
        <div className="glass-card p-6 text-center">
          <FiUsers className="mx-auto h-10 w-10 text-muted-foreground" />
          <h2 className="mt-4 text-lg font-semibold text-foreground">Accès refusé</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Vous n&apos;avez pas la permission de consulter les utilisateurs.
          </p>
        </div>
      </div>
    );
  }

  const filteredUsers = users.filter((u) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      u.first_name.toLowerCase().includes(q) ||
      u.last_name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.employee_code.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <div className="glass-card flex items-center gap-3 p-4!">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiUsers className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Utilisateurs</h1>
          <p className="text-sm text-muted-foreground">
            Gestion des comptes utilisateurs et des rôles
          </p>
        </div>
      </div>

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher un utilisateur..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouvel utilisateur
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-48 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && (
        <UserCardsList users={filteredUsers} onEditUser={openEdit} />
      )}

      {showForm && (
        <UserFormModal
          editing={editing}
          roles={roles}
          onSubmit={handleSubmit}
          onCancel={closeForm}
        />
      )}

      {userToDelete && (
        <UserDeleteDialog
          user={userToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setUserToDelete(null)}
        />
      )}
    </div>
  );
}
