'use client';

import { FiFileText } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ReportsTable } from '../components/reports';
import { ReportTemplateTable } from '../components/templates';

export default function ReportsScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiFileText className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Rapports</h1>
          <p className="text-sm text-muted-foreground">
            Rapports liés aux missions, modèles de rapport et validation
          </p>
        </div>
      </div>

      <Tabs defaultValue="reports">
        <TabsList>
          <TabsTrigger value="reports">Rapports</TabsTrigger>
          <TabsTrigger value="templates">Modèles</TabsTrigger>
        </TabsList>

        <TabsContent value="reports">
          <ReportsTable />
        </TabsContent>
        <TabsContent value="templates">
          <ReportTemplateTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}