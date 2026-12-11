'use client';

import * as React from 'react';
import {
  FiAlertCircle,
  FiCheckCircle,
  FiEdit2,
  FiPlus,
  FiSearch,
  FiShield,
  FiTrash2,
} from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useUsersStore } from '@/features/users/store/user.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import { createRoleSchema } from '@/features/users/schemas/role.schema';
import type { RoleWithPermissions } from '@/features/users/types/role.types';
import type { ApiError } from '@/lib/api/client';
import { ConfirmResetDialog } from './ConfirmResetDialog';
import { PermissionPicker } from './PermissionPicker';

/**
 * Onglet « Rôles » de la page Paramètres.
 *
 * L'administrateur crée un rôle (nom + description) puis coche ses droits
 * d'accès dans une liste lisible (« Voir les incidents », « Gérer les
 * abonnés »...). Les codes techniques (`incidents.view`) ne sont jamais
 * affichés ni saisis.
 *
 * Les droits peuvent être ajustés à tout moment en modifiant le rôle.
 * La suppression renvoie 409 si des utilisateurs ont encore ce rôle.
 */
export function RolesTab() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const roles = useUsersStore((s) => s.roles);
  const permissions = useUsersStore((s) => s.permissions);
  const isLoading = useUsersStore((s) => s.isLoading);
  const fetchRoles = useUsersStore((s) => s.fetchRoles);
  const fetchPermissions = useUsersStore((s) => s.fetchPermissions);
  const createRole = useUsersStore((s) => s.createRole);
  const updateRole = useUsersStore((s) => s.updateRole);
  const deleteRole = useUsersStore((s) => s.deleteRole);

  const canCreate = hasModulePermission(currentUser, 'roles', 'create');
  const canEdit = hasModulePermission(currentUser, 'roles', 'edit');
  const canDelete = hasModulePermission(currentUser, 'roles', 'delete');

  const [search, setSearch] = React.useState('');
  const [name, setName] = React.useState('');
  const [description, setDescription] = React.useState('');
  const [selectedPermissions, setSelectedPermissions] = React.useState<string[]>([]);
  const [editing, setEditing] = React.useState<RoleWithPermissions | null>(null);
  const [editName, setEditName] = React.useState('');
  const [editDescription, setEditDescription] = React.useState('');
  const [editPermissionIds, setEditPermissionIds] = React.useState<string[]>([]);
  const [toDelete, setToDelete] = React.useState<RoleWithPermissions | null>(null);
  const [error, setError] = React.useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = React.useState<Record<string, string>>({});
  const [success, setSuccess] = React.useState<string | null>(null);
  const [isSaving, setIsSaving] = React.useState(false);
  const [isDeleting, setIsDeleting] = React.useState(false);

  // Par défaut, un nouveau rôle peut toujours gérer son propre profil :
  // c'est le seul droit accordé à tous les agents (page Paramètres).
  const defaultPermissionIds = React.useCallback(() => {
    const profileManage = permissions.find(
      (permission) => permission.code === 'profile.manage'
    );
    return profileManage ? [profileManage.id] : [];
  }, [permissions]);

  const defaultApplied = React.useRef(false);

  React.useEffect(() => {
    if (defaultApplied.current || permissions.length === 0) return;
    setSelectedPermissions(defaultPermissionIds());
    defaultApplied.current = true;
  }, [permissions, defaultPermissionIds]);

  React.useEffect(() => {
    if (roles.length === 0) fetchRoles().catch(() => undefined);
    if (permissions.length === 0) fetchPermissions().catch(() => undefined);
  }, [roles.length, permissions.length, fetchRoles, fetchPermissions]);

  const filtered = React.useMemo(() => {
    if (!search) return roles;
    const q = search.toLowerCase();
    return roles.filter(
      (r) =>
        r.name.toLowerCase().includes(q) ||
        (r.description ?? '').toLowerCase().includes(q)
    );
  }, [roles, search]);

  const toFieldErrors = (caught: unknown): Record<string, string> => {
    const apiError = caught as ApiError;
    const errors: Record<string, string> = {};
    Object.entries(apiError.fieldErrors ?? {}).forEach(([key, messages]) => {
      if (messages?.length) errors[key] = messages[0];
    });
    return errors;
  };

  const handleCreate = async () => {
    const parsed = createRoleSchema.safeParse({
      name,
      description: description.trim() || null,
      permission_ids: selectedPermissions,
    });

    if (!parsed.success) {
      const errors: Record<string, string> = {};
      parsed.error.issues.forEach((issue) => {
        const key = String(issue.path[0] ?? '');
        if (key && !errors[key]) errors[key] = issue.message;
      });
      setFieldErrors(errors);
      return;
    }

    setError(null);
    setSuccess(null);
    setFieldErrors({});
    setIsSaving(true);
    try {
      await createRole({
        name: parsed.data.name,
        description: parsed.data.description ?? null,
        permission_ids: parsed.data.permission_ids,
      });
      setName('');
      setDescription('');
      setSelectedPermissions(defaultPermissionIds());
      setSuccess('Rôle créé.');
    } catch (caught) {
      const apiError = caught as ApiError;
      setError(apiError.message);
      setFieldErrors(toFieldErrors(caught));
    } finally {
      setIsSaving(false);
    }
  };

  const startEdit = (role: RoleWithPermissions) => {
    setEditing(role);
    setEditName(role.name);
    setEditDescription(role.description ?? '');
    setEditPermissionIds(role.permissions.map((permission) => permission.id));
    setError(null);
    setSuccess(null);
    setFieldErrors({});
  };

  const handleUpdate = async () => {
    if (!editing) return;

    const nextName = editName.trim();
    const nextDescription = editDescription.trim() || null;

    if (!nextName) {
      setFieldErrors({ name: 'Le nom du rôle est obligatoire.' });
      return;
    }

    setError(null);
    setSuccess(null);
    setIsSaving(true);
    try {
      await updateRole(editing.id, {
        name: nextName,
        description: nextDescription,
        permission_ids: editPermissionIds,
      });
      setEditing(null);
      setSuccess('Rôle modifié.');
    } catch (caught) {
      const apiError = caught as ApiError;
      setError(apiError.message);
      setFieldErrors(toFieldErrors(caught));
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!toDelete) return;
    setIsDeleting(true);
    setError(null);
    try {
      await deleteRole(toDelete.id);
      setToDelete(null);
      setSuccess('Rôle supprimé.');
    } catch (caught) {
      const apiError = caught as ApiError;
      setError(apiError.message);
      setToDelete(null);
    } finally {
      setIsDeleting(false);
    }
  };

  if (isLoading && roles.length === 0) {
    return (
      <div className="space-y-4">
        {[1, 2].map((i) => (
          <div key={i} className="glass-card h-32 animate-pulse bg-muted/50" />
        ))}
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <p className="flex items-start gap-2 rounded-xl border border-danger/30 bg-status-urgent-bg px-3 py-2 text-xs text-status-urgent-fg">
          <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {error}
        </p>
      )}

      {success && (
        <p className="flex items-start gap-2 rounded-xl border border-success/30 bg-status-success-bg px-3 py-2 text-xs text-status-success-fg">
          <FiCheckCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          {success}
        </p>
      )}

      <section className="glass-card space-y-4">
        <header className="flex items-center gap-3">
          <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-secondary/10 text-secondary">
            <FiShield className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-base font-semibold text-foreground">Rôles</h2>
            <p className="text-xs text-muted-foreground">
              {roles.length} rôle{roles.length > 1 ? 's' : ''} en base — créez le
              rôle puis cochez ses droits d&apos;accès.
            </p>
          </div>
        </header>

        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Nom du rôle</label>
            <Input
              placeholder="ex. Ingénieur"
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                setFieldErrors((c) => ({ ...c, name: '' }));
                setError(null);
              }}
              error={Boolean(fieldErrors.name)}
            />
            {fieldErrors.name && (
              <p className="text-xs text-status-urgent-fg">{fieldErrors.name}</p>
            )}
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-foreground">Description</label>
            <Input
              placeholder="ex. Études et suivi technique"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <p className="text-sm font-medium text-foreground">
            Droits d&apos;accès du rôle
          </p>
          <p className="text-xs text-muted-foreground">
            Cochez ce que les utilisateurs de ce rôle pourront faire. Les
            utilisateurs héritent immédiatement de ces droits.
          </p>
          <PermissionPicker
            permissions={permissions}
            selected={selectedPermissions}
            onChange={setSelectedPermissions}
          />
          {selectedPermissions.length === 0 && (
            <p className="flex items-start gap-2 text-xs text-status-warning-fg">
              <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              Aucun droit sélectionné : les utilisateurs de ce rôle n&apos;auront
              accès à aucune page.
            </p>
          )}
        </div>

        {canCreate && (
          <div className="flex justify-end">
            <Button onClick={handleCreate} isLoading={isSaving} className="h-11">
              <FiPlus className="h-4 w-4" />
              Créer le rôle
            </Button>
          </div>
        )}
      </section>

      <div className="w-full max-w-sm">
        <Input
          leftIcon={FiSearch}
          className="h-9"
          placeholder="Rechercher un rôle..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiShield className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucun rôle trouvé</p>
          <p className="text-xs text-muted-foreground/60 mt-1">
            Créez un rôle depuis le formulaire ci-dessus.
          </p>
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        {filtered.map((role) => {
          const isEditing = editing?.id === role.id;

          return (
            <div
              key={role.id}
              className={`glass-card space-y-4 ${isEditing ? 'lg:col-span-2' : ''}`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0 flex-1">
                  {isEditing ? (
                    <Input
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      error={Boolean(fieldErrors.name)}
                      className="mb-2"
                    />
                  ) : (
                    <h3 className="font-semibold text-foreground">{role.name}</h3>
                  )}
                  {isEditing ? (
                    <Textarea
                      value={editDescription}
                      onChange={(e) => setEditDescription(e.target.value)}
                      className="min-h-[3rem]"
                    />
                  ) : (
                    role.description && (
                      <p className="text-xs text-muted-foreground">
                        {role.description}
                      </p>
                    )
                  )}
                </div>

                <div className="flex gap-2 shrink-0">
                  {isEditing ? (
                    <>
                      {canEdit && (
                        <Button size="sm" onClick={handleUpdate} isLoading={isSaving}>
                          Enregistrer
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => setEditing(null)}
                      >
                        Annuler
                      </Button>
                    </>
                  ) : (
                    <>
                      {canEdit && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => startEdit(role)}
                          title="Modifier"
                        >
                          <FiEdit2 className="h-4 w-4" />
                        </Button>
                      )}
                      {canDelete && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => setToDelete(role)}
                          title="Supprimer"
                          className="text-status-urgent-fg"
                        >
                          <FiTrash2 className="h-4 w-4" />
                        </Button>
                      )}
                    </>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="space-y-1.5">
                  <p className="text-sm font-medium text-foreground">
                    Droits d&apos;accès du rôle
                  </p>
                  <PermissionPicker
                    permissions={permissions}
                    selected={editPermissionIds}
                    onChange={setEditPermissionIds}
                  />
                  {editPermissionIds.length === 0 && (
                    <p className="flex items-start gap-2 text-xs text-status-warning-fg">
                      <FiAlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                      Aucun droit sélectionné : les utilisateurs de ce rôle
                      n&apos;auront accès à aucune page.
                    </p>
                  )}
                </div>
              )}

              {isEditing && fieldErrors.name && (
                <p className="text-xs text-status-urgent-fg">{fieldErrors.name}</p>
              )}
            </div>
          );
        })}
      </div>

      {toDelete && (
        <ConfirmResetDialog
          title="Supprimer ce rôle ?"
          message={`Le rôle « ${toDelete.name} » sera définitivement supprimé. Si des utilisateurs ont encore ce rôle, l'action sera refusée.`}
          confirmLabel="Supprimer"
          isLoading={isDeleting}
          onConfirm={handleDelete}
          onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
