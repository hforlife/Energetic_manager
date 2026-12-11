'use client';

import * as React from 'react';
import { FiEdit2, FiTrash2, FiMapPin } from 'react-icons/fi';
import {
  Table,
  TableHeader,
  TableBody,
  TableRow,
  TableHead,
  TableCell,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { useAuthStore, hasModulePermission } from '@/features/auth/store/auth.store';
import type { Address } from '../types';

export interface LocalisationTableProps {
  addresses: Address[];
  isLoading?: boolean;
  onEdit?: (address: Address) => void;
  onDelete?: (address: Address) => void;
}

export function LocalisationTable({
  addresses,
  isLoading,
  onEdit,
  onDelete,
}: LocalisationTableProps) {
  const currentUser = useAuthStore((s) => s.currentUser);
  const canEdit = hasModulePermission(currentUser, 'localisation', 'edit');
  const canDelete = hasModulePermission(currentUser, 'localisation', 'delete');
  return (
    <div className="card-base p-0 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Adresse</TableHead>
            <TableHead>Coordonnées</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                Chargement...
              </TableCell>
            </TableRow>
          )}

          {!isLoading && addresses.length === 0 && (
            <TableRow>
              <TableCell colSpan={3} className="text-center text-muted-foreground py-8">
                Aucune adresse enregistrée
              </TableCell>
            </TableRow>
          )}

          {!isLoading &&
            addresses.map((address) => (
              <TableRow key={address.id}>
                <TableCell>
                  <div className="flex items-center gap-2">
                    <FiMapPin className="h-4 w-4 text-secondary shrink-0" />
                    <span className="font-medium">{address.address_line}</span>
                  </div>
                </TableCell>
                <TableCell>
                  {address.latitude && address.longitude ? (
                    <span className="text-muted-foreground text-xs">
                      {address.latitude.toFixed(4)}, {address.longitude.toFixed(4)}
                    </span>
                  ) : (
                    <span className="text-muted-foreground text-xs">—</span>
                  )}
                </TableCell>
                <TableCell className="text-right">
                  <div className="flex justify-end gap-2">
                    {canEdit && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onEdit?.(address)}
                      >
                        <FiEdit2 className="h-4 w-4" />
                      </Button>
                    )}
                    {canDelete && (
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        onClick={() => onDelete?.(address)}
                        className="text-status-urgent-fg hover:bg-status-urgent-bg"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              </TableRow>
            ))}
        </TableBody>
      </Table>
    </div>
  );
}