'use client';

import { FiClipboard } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { MissionTable } from '../components/missions';
import { MissionTypeTable } from '../components/mission-types';
import { MissionStatusesTable } from '../components/statuses/MissionStatusesTable';
import { MissionAgentsTable } from '../components/agents/MissionAgentsTable';
import { MissionHistoriesList } from '../components/histories/MissionHistoriesList';

export default function MissionsScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiClipboard className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Missions</h1>
          <p className="text-sm text-muted-foreground">
            Programmation des missions terrain, affectation des équipes et suivi des statuts
          </p>
        </div>
      </div>

      <Tabs defaultValue="missions">
        <TabsList>
          <TabsTrigger value="missions">Missions</TabsTrigger>
          <TabsTrigger value="agents">Affectations</TabsTrigger>
          <TabsTrigger value="histories">Historique</TabsTrigger>
          <TabsTrigger value="types">Types de mission</TabsTrigger>
          <TabsTrigger value="statuses">Statuts</TabsTrigger>
        </TabsList>

        <TabsContent value="missions">
          <MissionTable />
        </TabsContent>
        <TabsContent value="agents">
          <MissionAgentsTable />
        </TabsContent>
        <TabsContent value="histories">
          <MissionHistoriesList />
        </TabsContent>
        <TabsContent value="types">
          <MissionTypeTable />
        </TabsContent>
        <TabsContent value="statuses">
          <MissionStatusesTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}