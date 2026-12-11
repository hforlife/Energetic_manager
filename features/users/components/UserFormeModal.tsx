'use client';

import * as React from 'react';
import { FiAlertTriangle } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useUsersStore } from '../store/user.store';
import { useAuthStore, hasRole } from '@/features/auth/store/auth.store';
import type { UserWithRoles, CreateUserPayload, UpdateUserPayload } from '../types/user.types';
import type { RoleWithPermissions } from '../types/role.types';
import type { ApiError } from '@/lib/api/client';

const ADMIN_ROLE_NAME = 'Administrateur';

interface UserFormModalProps {
  editing: UserWithRoles | null;
  roles: RoleWithPermissions[];
  onSubmit: (payload: CreateUserPayload | UpdateUserPayload) => Promise<void>;
  onCancel: () => void;
}

export function UserFormModal({ editing, roles, onSubmit, onCancel }: UserFormModalProps) {
  const fetchNextEmployeeCode = useUsersStore((s) => s.fetchNextEmployeeCode);
  const currentUser = useAuthStore((s) => s.currentUser);
  const isAdmin = hasRole(currentUser, ADMIN_ROLE_NAME);
  const [form, setForm] = React.useState({
    employee_code: editing?.employee_code ?? '',
    first_name: editing?.first_name ?? '',
    last_name: editing?.last_name ?? '',
    email: editing?.email ?? '',
    phone: editing?.phone ?? '',
    status: editing?.status ?? 'ACTIVE' as const,
    password: '',
    role_ids: editing?.roles.map((r) => r.id) ?? [] as string[],
  });
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [isLoadingCode, setIsLoadingCode] = React.useState(() => !editing);
  const [roleToConfirm, setRoleToConfirm] = React.useState<RoleWithPermissions | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});

  const visibleRoles = isAdmin
    ? roles
    : roles.filter((role) => role.name !== ADMIN_ROLE_NAME);

  React.useEffect(() => {
    if (editing) return;
    let active = true;
    fetchNextEmployeeCode()
      .then((code) => {
        if (active) setForm((f) => ({ ...f, employee_code: code }));
      })
      .catch(() => {
        // Repli : le champ reste saisissable si l'API échoue.
      })
      .finally(() => {
        if (active) setIsLoadingCode(false);
      });
    return () => {
      active = false;
    };
  }, [editing, fetchNextEmployeeCode]);

  const toFieldErrors = (caught: unknown): Record<string, string> => {
    const apiError = caught as ApiError;
    const errors: Record<string, string> = {};
    Object.entries(apiError.fieldErrors ?? {}).forEach(([key, messages]) => {
      if (!messages?.length) return;
      // Les erreurs de rôle arrivent sous la forme `role_ids.0`, `role_ids.1`…
      const field = key.startsWith('role_ids.') ? 'role_ids' : key;
      if (!errors[field]) errors[field] = messages[0];
    });
    return errors;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    setError(null);
    setFieldErrors({});
    try {
      if (editing) {
        const { password: _p, ...rest } = form;
        await onSubmit(rest as UpdateUserPayload);
      } else {
        await onSubmit(form as CreateUserPayload);
      }
    } catch (caught) {
      const apiError = caught as ApiError;
      setError(apiError?.message ?? 'Une erreur est survenue.');
      setFieldErrors(toFieldErrors(caught));
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleRoleClick = (roleId: string) => {
    const role = roles.find((r) => r.id === roleId);
    if (!role) return;

    if (!form.role_ids.includes(roleId)) {
      setRoleToConfirm(role);
      return;
    }
    toggleRole(roleId);
  };

  const confirmRole = () => {
    if (roleToConfirm) toggleRole(roleToConfirm.id);
    setRoleToConfirm(null);
  };

  const toggleRole = (roleId: string) => {
    setForm((f) => ({
      ...f,
      role_ids: f.role_ids.includes(roleId)
        ? f.role_ids.filter((id) => id !== roleId)
        : [...f.role_ids, roleId],
    }));
  };

  return (
    <>
      <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
        <div className="glass-modal w-full max-w-lg max-h-[90vh] overflow-y-auto space-y-5 p-5">
          <h3 className="text-lg font-semibold text-foreground">
            {editing ? 'Modifier l\'utilisateur' : 'Nouvel utilisateur'}
          </h3>

          {error && (
            <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-status-urgent-bg px-3 py-2 text-xs text-status-urgent-fg">
              <FiAlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              {error}
            </p>
          )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Prénom</label>
              <Input
                placeholder="Ex: Moussa"
                value={form.first_name}
                onChange={(e) => setForm((f) => ({ ...f, first_name: e.target.value }))}
                error={Boolean(fieldErrors.first_name)}
                required
              />
              {fieldErrors.first_name && (
                <p className="text-xs text-status-urgent-fg">{fieldErrors.first_name}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Nom</label>
              <Input
                placeholder="Ex: Traoré"
                value={form.last_name}
                onChange={(e) => setForm((f) => ({ ...f, last_name: e.target.value }))}
                error={Boolean(fieldErrors.last_name)}
                required
              />
              {fieldErrors.last_name && (
                <p className="text-xs text-status-urgent-fg">{fieldErrors.last_name}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Code employé</label>
              <Input
                disabled={editing ? true : isLoadingCode || Boolean(form.employee_code)}
                placeholder="Ex: EMP-001"
                value={isLoadingCode ? '…' : form.employee_code}
                onChange={!editing && !isLoadingCode ? (e) => setForm((f) => ({ ...f, employee_code: e.target.value })) : undefined}
                error={Boolean(fieldErrors.employee_code)}
                className="font-mono"
              />
              {fieldErrors.employee_code && (
                <p className="text-xs text-status-urgent-fg">{fieldErrors.employee_code}</p>
              )}
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Statut</label>
              <select
                value={form.status}
                onChange={(e) => setForm((f) => ({ ...f, status: e.target.value as 'ACTIVE' | 'INACTIVE' | 'SUSPENDED' }))}
                className="input-base"
              >
                <option value="ACTIVE">Actif</option>
                <option value="INACTIVE">Inactif</option>
                <option value="SUSPENDED">Suspendu</option>
              </select>
            </div>
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Email</label>
            <Input
              type="email"
              placeholder="Ex: moussa.traore@edm-mali.ml"
              value={form.email}
              onChange={(e) => setForm((f) => ({ ...f, email: e.target.value }))}
              error={Boolean(fieldErrors.email)}
              required
            />
            {fieldErrors.email && (
              <p className="text-xs text-status-urgent-fg">{fieldErrors.email}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Téléphone</label>
            <Input
              placeholder="Ex: +223 76 00 00 01"
              value={form.phone}
              onChange={(e) => setForm((f) => ({ ...f, phone: e.target.value }))}
              error={Boolean(fieldErrors.phone)}
            />
            {fieldErrors.phone && (
              <p className="text-xs text-status-urgent-fg">{fieldErrors.phone}</p>
            )}
          </div>

          {!editing && (
            <div className="space-y-1.5">
              <label className="text-sm font-medium text-foreground">Mot de passe</label>
              <Input
                type="password"
                placeholder="Minimum 8 caractères"
                value={form.password}
                onChange={(e) => setForm((f) => ({ ...f, password: e.target.value }))}
                error={Boolean(fieldErrors.password)}
                required={!editing}
                minLength={8}
              />
              {fieldErrors.password && (
                <p className="text-xs text-status-urgent-fg">{fieldErrors.password}</p>
              )}
            </div>
          )}

          <div className="space-y-2">
            <label className="text-sm font-medium text-foreground">Rôles</label>
            {fieldErrors.role_ids && (
              <p className="text-xs text-status-urgent-fg">{fieldErrors.role_ids}</p>
            )}
            <div className="flex flex-wrap gap-2">
              {visibleRoles.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  onClick={() => handleRoleClick(role.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all border ${
                    form.role_ids.includes(role.id)
                      ? 'bg-secondary text-secondary-foreground border-secondary'
                      : 'bg-muted text-muted-foreground border-transparent hover:border-border-custom'
                  }`}
                >
                  {role.name}
                </button>
              ))}
            </div>
          </div>

          <div className="flex justify-end gap-3 pt-2">
            <Button type="button" variant="outline" onClick={onCancel}>
              Annuler
            </Button>
            <Button type="submit" variant="primary" isLoading={isSubmitting}>
              {editing ? 'Mettre à jour' : 'Créer'}
            </Button>
          </div>
        </form>
        </div>
      </div>

      {roleToConfirm && (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 backdrop-blur-sm p-4">
          <div className="glass-modal w-full max-w-sm space-y-4 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-status-warning-bg text-status-warning-fg">
                <FiAlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="font-semibold text-foreground">Confirmer l&apos;affectation</h3>
            </div>
            <p className="text-sm text-muted-foreground">
              Voulez-vous affecter le rôle <span className="font-medium text-secondary">{roleToConfirm.name}</span>{' '}
              à cet utilisateur ?
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <Button variant="outline" onClick={() => setRoleToConfirm(null)}>
                Annuler
              </Button>
              <Button variant="secondary" onClick={confirmRole}>
                Confirmer
              </Button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
