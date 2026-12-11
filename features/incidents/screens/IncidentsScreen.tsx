'use client';

import { FiAlertTriangle } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { IncidentStatsCards } from '../components/incidents/IncidentStatsCards';
import { IncidentTable } from '../components/incidents';
import { IncidentTypeTable } from '../components/incident-types';
import { IncidentStatusesTable } from '../components/statuses/IncidentStatusesTable';
import { IncidentHistoriesList } from '../components/histories/IncidentHistoriesList';

export default function IncidentsScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-status-urgent-bg/15 text-status-urgent-fg backdrop-blur">
          <FiAlertTriangle className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Incidents</h1>
          <p className="text-sm text-muted-foreground">
            Signalement des incidents terrain — l&apos;administrateur est notifié automatiquement
          </p>
        </div>
      </div>

      <Tabs defaultValue="incidents">
        <TabsList>
          <TabsTrigger value="incidents">Incidents</TabsTrigger>
          <TabsTrigger value="types">Types d&apos;incident</TabsTrigger>
          <TabsTrigger value="statuses">Statuts</TabsTrigger>
          <TabsTrigger value="histories">Historique</TabsTrigger>
        </TabsList>

        <TabsContent value="incidents">
          <div className="space-y-4">
            <IncidentStatsCards />
            <IncidentTable />
          </div>
        </TabsContent>
        <TabsContent value="types">
          <IncidentTypeTable />
        </TabsContent>
        <TabsContent value="statuses">
          <IncidentStatusesTable />
        </TabsContent>
        <TabsContent value="histories">
          <IncidentHistoriesList />
        </TabsContent>
      </Tabs>
    </div>
  );
}