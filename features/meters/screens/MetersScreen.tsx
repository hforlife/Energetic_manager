'use client';

import { FiZap } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { MeterTable } from '../components/meters';
import { MeterTypeTable } from '../components/meter-types';
import { MeterReadingsTable } from '../components/readings';
import { MeterChangesTable } from '../components/changes';

export default function MetersScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiZap className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Compteurs</h1>
          <p className="text-sm text-muted-foreground">
            Gestion des compteurs, types, relevés et changements
          </p>
        </div>
      </div>

      <Tabs defaultValue="meters">
        <TabsList>
          <TabsTrigger value="meters">Compteurs</TabsTrigger>
          <TabsTrigger value="meter-types">Types de compteurs</TabsTrigger>
          <TabsTrigger value="readings">Relevés</TabsTrigger>
          <TabsTrigger value="changes">Changements</TabsTrigger>
        </TabsList>

        <TabsContent value="meters">
          <MeterTable />
        </TabsContent>
        <TabsContent value="meter-types">
          <MeterTypeTable />
        </TabsContent>
        <TabsContent value="readings">
          <MeterReadingsTable />
        </TabsContent>
        <TabsContent value="changes">
          <MeterChangesTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}