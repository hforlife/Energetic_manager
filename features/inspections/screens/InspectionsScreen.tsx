'use client';

import { FiTool } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { InspectionTable } from '../components/inspections';
import { InspectionResultsTable } from '../components/results/InspectionResultsTable';

export default function InspectionsScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiTool className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Inspections</h1>
          <p className="text-sm text-muted-foreground">
            Inspections techniques liées aux missions et aux installations
          </p>
        </div>
      </div>

      <Tabs defaultValue="inspections">
        <TabsList>
          <TabsTrigger value="inspections">Inspections</TabsTrigger>
          <TabsTrigger value="results">Résultats</TabsTrigger>
        </TabsList>

        <TabsContent value="inspections">
          <InspectionTable />
        </TabsContent>
        <TabsContent value="results">
          <InspectionResultsTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}