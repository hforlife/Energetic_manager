'use client';

import * as React from 'react';
import { FiSearch } from 'react-icons/fi';
import { Input } from '@/components/ui/input';
import { FALLBACK_CATALOG } from '@/features/users/types/permission-catalog';
import type { Permission } from '@/features/users/types/permission.types';

/**
 * Sélecteur de droits d'accès par cases à cocher.
 *
 * Affiche uniquement les libellés lisibles des permissions
 * (« Voir les incidents », « Ajouter un abonné », « Modifier un abonné », « Supprimer un abonné », ...)
 * et jamais le code technique (`incidents.view`). Le code n'est utilisé que pour regrouper
 * les droits par module.
 */

const MODULE_LABELS = new Map(
  FALLBACK_CATALOG.modules.map((module) => [module.code, module.label])
);

function moduleLabel(code: string): string {
  const prefix = code.split('.')[0] ?? '';
  const known = MODULE_LABELS.get(prefix);
  if (known) return known;
  if (!prefix) return 'Autres droits';
  return prefix.charAt(0).toUpperCase() + prefix.slice(1);
}

function groupPermissions(permissions: Permission[]) {
  const groups = new Map<string, { label: string; items: Permission[] }>();

  permissions.forEach((permission) => {
    const key = permission.code.split('.')[0] ?? '';
    const group = groups.get(key) ?? {
      label: moduleLabel(permission.code),
      items: [],
    };
    group.items.push(permission);
    groups.set(key, group);
  });

  return Array.from(groups.values())
    .map((group) => ({
      ...group,
      items: [...group.items].sort((a, b) => a.name.localeCompare(b.name, 'fr')),
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'fr'));
}

interface PermissionPickerProps {
  permissions: Permission[];
  selected: string[];
  onChange: (selected: string[]) => void;
  disabled?: boolean;
}

export function PermissionPicker({
  permissions,
  selected,
  onChange,
  disabled = false,
}: PermissionPickerProps) {
  const [search, setSearch] = React.useState('');

  const filtered = React.useMemo(() => {
    if (!search.trim()) return permissions;
    const query = search.trim().toLowerCase();
    return permissions.filter((permission) =>
      permission.name.toLowerCase().includes(query)
    );
  }, [permissions, search]);

  const groups = React.useMemo(() => groupPermissions(filtered), [filtered]);
  const selectedSet = React.useMemo(() => new Set(selected), [selected]);

  const toggle = (id: string) => {
    if (disabled) return;
    onChange(
      selectedSet.has(id)
        ? selected.filter((value) => value !== id)
        : [...selected, id]
    );
  };

  const toggleGroup = (items: Permission[], checked: boolean) => {
    if (disabled) return;
    const ids = items.map((item) => item.id);
    if (checked) {
      const next = new Set([...selected, ...ids]);
      onChange(Array.from(next));
    } else {
      onChange(selected.filter((id) => !ids.includes(id)));
    }
  };

  const selectAllVisible = () => {
    if (disabled) return;
    const next = new Set([...selected, ...filtered.map((item) => item.id)]);
    onChange(Array.from(next));
  };

  const deselectAllVisible = () => {
    if (disabled) return;
    const visibleIds = new Set(filtered.map((item) => item.id));
    onChange(selected.filter((id) => !visibleIds.has(id)));
  };

  return (
    <div className="rounded-xl border border-border-custom bg-card/40">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-border-custom bg-muted/40 px-3 py-2">
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
            Droits d&apos;accès
          </span>
          <span className="badge-info">
            {selected.length} sélectionné{selected.length > 1 ? 's' : ''}
          </span>
        </div>
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={selectAllVisible}
            disabled={disabled || filtered.length === 0}
            className="text-xs font-medium text-secondary hover:underline disabled:opacity-40"
          >
            Tout cocher
          </button>
          <button
            type="button"
            onClick={deselectAllVisible}
            disabled={disabled || filtered.length === 0}
            className="text-xs font-medium text-muted-foreground hover:underline disabled:opacity-40"
          >
            Tout décocher
          </button>
        </div>
      </div>

      <div className="border-b border-border-custom p-3">
        <Input
          leftIcon={FiSearch}
          className="h-9"
          placeholder="Rechercher un droit (ex. incidents)..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          disabled={disabled}
        />
      </div>

      <div className="max-h-72 space-y-3 overflow-y-auto p-3">
        {groups.length === 0 && (
          <p className="py-6 text-center text-xs text-muted-foreground">
            {permissions.length === 0
              ? 'Chargement des droits disponibles...'
              : 'Aucun droit ne correspond à cette recherche.'}
          </p>
        )}

        {groups.map((group) => {
          const groupIds = group.items.map((item) => item.id);
          const selectedCount = groupIds.filter((id) => selectedSet.has(id)).length;
          const allSelected = selectedCount === groupIds.length && groupIds.length > 0;

          return (
            <div
              key={group.label}
              className="space-y-2 rounded-xl border border-border-custom bg-card/60 p-3"
            >
              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-foreground">
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(event) => toggleGroup(group.items, event.target.checked)}
                  disabled={disabled}
                  className="h-4 w-4 shrink-0 rounded accent-secondary"
                />
                <span>{group.label}</span>
                <span className="text-[10px] font-normal text-muted-foreground">
                  {selectedCount}/{groupIds.length}
                </span>
              </label>

              <div className="grid grid-cols-1 gap-1.5 pl-6 sm:grid-cols-2">
                {group.items.map((permission) => (
                  <label
                    key={permission.id}
                    className="flex cursor-pointer items-center gap-2 text-xs text-foreground"
                  >
                    <input
                      type="checkbox"
                      checked={selectedSet.has(permission.id)}
                      onChange={() => toggle(permission.id)}
                      disabled={disabled}
                      className="h-4 w-4 shrink-0 rounded accent-secondary"
                    />
                    <span className="truncate" title={permission.name}>
                      {permission.name}
                    </span>
                  </label>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
