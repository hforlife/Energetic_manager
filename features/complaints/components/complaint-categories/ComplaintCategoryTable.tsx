'use client';

import * as React from 'react';
import { FiPlus, FiSearch, FiList, FiEdit2, FiTrash2, FiX } from 'react-icons/fi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from '@/components/ui/table';
import { useComplaintsStore } from '../../store/complaints.store';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';import { ComplaintCategoryForm } from './ComplaintCategoryForm';
import { ComplaintCategoryDeleteDialog } from './ComplaintCategoryDeleteDialog';
import type { ComplaintCategory, CreateComplaintCategoryPayload, UpdateComplaintCategoryPayload } from '../../types/index';

export function ComplaintCategoryTable() {
  const currentUser = useAuthStore((s) => s.currentUser);
  const categories = useComplaintsStore((s) => s.complaintCategories);
  const isLoading = useComplaintsStore((s) => s.isLoading);
  const error = useComplaintsStore((s) => s.error);
  const fetchComplaintCategories = useComplaintsStore((s) => s.fetchComplaintCategories);
  const createComplaintCategory = useComplaintsStore((s) => s.createComplaintCategory);
  const updateComplaintCategory = useComplaintsStore((s) => s.updateComplaintCategory);
  const deleteComplaintCategory = useComplaintsStore((s) => s.deleteComplaintCategory);
  const clearError = useComplaintsStore((s) => s.clearError);

  const canCreate = hasModulePermission(currentUser, 'complaints', 'create');
  const canEdit = hasModulePermission(currentUser, 'complaints', 'edit');
  const canDelete = hasModulePermission(currentUser, 'complaints', 'delete');

  const [search, setSearch] = React.useState('');
  const [showForm, setShowForm] = React.useState(false);
  const [editing, setEditing] = React.useState<ComplaintCategory | null>(null);
  const [categoryToDelete, setCategoryToDelete] = React.useState<ComplaintCategory | null>(null);

  React.useEffect(() => {
    if (categories.length === 0) fetchComplaintCategories();
  }, [categories.length, fetchComplaintCategories]);

  const filtered = categories.filter((c) => {
    if (!search) return true;
    const q = search.toLowerCase();
    return c.code.toLowerCase().includes(q) || c.name.toLowerCase().includes(q);
  });

  const openCreate = () => {
    setEditing(null);
    setShowForm(true);
  };

  const openEdit = (category: ComplaintCategory) => {
    setEditing(category);
    setShowForm(true);
  };

  const closeForm = () => {
    setShowForm(false);
    setEditing(null);
  };

  const handleSubmit = async (payload: CreateComplaintCategoryPayload | UpdateComplaintCategoryPayload) => {
    if (editing) {
      await updateComplaintCategory(editing.id, payload as UpdateComplaintCategoryPayload);
    } else {
      await createComplaintCategory(payload as CreateComplaintCategoryPayload);
    }
    closeForm();
  };

  const handleConfirmDelete = () => {
    if (!categoryToDelete) return;
    deleteComplaintCategory(categoryToDelete.id)
      .catch(() => undefined)
      .finally(() => setCategoryToDelete(null));
  };

  return (
    <div className="space-y-4">
      {error && (
        <div className="flex items-center justify-between gap-3 rounded-xl border border-danger/20 bg-danger/10 px-4 py-3 text-sm text-danger">
          <span>{error.message}</span>
          <button
            onClick={clearError}
            className="rounded-lg p-1 transition-colors hover:bg-danger/10"
            title="Fermer"
          >
            <FiX className="h-4 w-4" />
          </button>
        </div>
      )}

      <div className="flex items-center justify-between gap-4">
        <div className="w-full max-w-sm">
          <Input
            leftIcon={FiSearch} className="h-9"
            placeholder="Rechercher une catégorie..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        {canCreate && (
          <Button variant="primary" size="sm" onClick={openCreate} className="shrink-0">
            <FiPlus className="h-4 w-4" />
            Nouvelle catégorie
          </Button>
        )}
      </div>

      {isLoading && (
        <div className="space-y-2">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass-card h-14 animate-pulse bg-muted/50" />
          ))}
        </div>
      )}

      {!isLoading && filtered.length === 0 && (
        <div className="glass-card flex flex-col items-center justify-center py-10 text-center">
          <FiList className="h-10 w-10 text-muted-foreground/40 mb-3" />
          <p className="text-sm text-muted-foreground">Aucune catégorie de réclamation trouvée</p>
        </div>
      )}

      {!isLoading && filtered.length > 0 && (
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Code</TableHead>
              <TableHead>Libellé</TableHead>
              <TableHead className="w-20">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {filtered.map((category) => (
              <TableRow key={category.id}>
                <TableCell className="font-mono text-xs font-medium">{category.code}</TableCell>
                <TableCell className="text-xs">{category.name}</TableCell>
                <TableCell>
                  <div className="flex gap-1">
                    {canEdit && (
                      <button
                        onClick={() => openEdit(category)}
                        className="p-1.5 rounded-lg hover:bg-muted text-muted-foreground hover:text-foreground transition-colors"
                      >
                        <FiEdit2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button
                        onClick={() => setCategoryToDelete(category)}
                        className="p-1.5 rounded-lg hover:bg-status-urgent-bg text-muted-foreground hover:text-status-urgent-fg transition-colors"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {showForm && (
        <ComplaintCategoryForm editing={editing} onSubmit={handleSubmit} onCancel={closeForm} />
      )}

      {categoryToDelete && (
        <ComplaintCategoryDeleteDialog
          category={categoryToDelete}
          onConfirm={handleConfirmDelete}
          onCancel={() => setCategoryToDelete(null)}
        />
      )}
    </div>
  );
}