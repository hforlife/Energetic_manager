'use client';

import { FiMapPin } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import {
  RegionTable,
  CityTable,
  CommuneTable,
  NeighborhoodTable,
} from '@/features/localisation/components';

export default function LocalisationPage() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiMapPin className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Localisation</h1>
          <p className="text-sm text-muted-foreground">
            Gestion du référentiel géographique : régions, villes, communes, quartiers
          </p>
        </div>
      </div>

      <Tabs defaultValue="regions">
        <TabsList>
          <TabsTrigger value="regions">Régions</TabsTrigger>
          <TabsTrigger value="cities">Villes</TabsTrigger>
          <TabsTrigger value="communes">Communes</TabsTrigger>
          <TabsTrigger value="neighborhoods">Quartiers</TabsTrigger>
        </TabsList>

        <TabsContent value="regions">
          <RegionTable />
        </TabsContent>
        <TabsContent value="cities">
          <CityTable />
        </TabsContent>
        <TabsContent value="communes">
          <CommuneTable />
        </TabsContent>
        <TabsContent value="neighborhoods">
          <NeighborhoodTable />
        </TabsContent>
      </Tabs>
    </div>
  );
}