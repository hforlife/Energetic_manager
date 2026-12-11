'use client';

import { FiAlertCircle } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ComplaintTable } from '../components/complaints';
import { ComplaintCategoryTable } from '../components/complaint-categories';
import { ComplaintStatusesTable } from '../components/statuses/ComplaintStatusesTable';
import { ComplaintStatsCards } from '../components/ComplaintStatsCards';

export default function ComplaintsScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiAlertCircle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Réclamations</h1>
          <p className="text-sm text-muted-foreground">
            Réclamations soumises par les abonnés, réception et gestion par l&apos;administration
          </p>
        </div>
      </div>

      <ComplaintStatsCards />

      <Tabs defaultValue="complaints">
        <TabsList>
          <TabsTrigger value="complaints">Réclamations</TabsTrigger>
          <TabsTrigger value="categories">Catégories</TabsTrigger>
          <TabsTrigger value="statuses">Statuts</TabsTrigger>
        </TabsList>

        <TabsContent value="complaints">
          <ComplaintTable />
        </TabsContent>
        <TabsContent value="categories">
          <ComplaintCategoryTable />
        </TabsContent>
        <TabsContent value="statuses">
          <ComplaintStatusesTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}