'use client';

import { FiBarChart2 } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { ConsumptionStatsCards } from '../components/ConsumptionStatsCards';
import { ConsumptionLineChart } from '../components/charts/ConsumptionLineChart';
import { ConsumptionBarChart } from '../components/charts/ConsumptionBarChart';
import { ConsumptionDoughnutChart } from '../components/charts/ConsumptionDoughnutChart';
import { ConsumptionsTable } from '../components/ConsumptionsTable';
import { ConsumptionStatisticsTable } from '../components/ConsumptionStatisticsTable';
import { ConsumptionAlertsList } from '../components/ConsumptionAlertsList';

export default function ConsumptionScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiBarChart2 className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Consommations</h1>
          <p className="text-sm text-muted-foreground">
            Analyse globale de la consommation, statistiques et alertes
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Vue d&apos;ensemble</TabsTrigger>
          <TabsTrigger value="details">Détail par abonné</TabsTrigger>
          <TabsTrigger value="statistics">Statistiques</TabsTrigger>
          <TabsTrigger value="alerts">Alertes</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" keepMounted>
          <div className="space-y-4">
            <ConsumptionStatsCards />

            <div className="grid gap-4 lg:grid-cols-3">
              <div className="glass-card lg:col-span-2">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Évolution mensuelle de la consommation</h2>
                  <p className="text-xs text-muted-foreground">Moyenne et maximum par mois (kWh)</p>
                </div>
                <div className="relative mt-4 h-72">
                  <ConsumptionLineChart />
                </div>
              </div>

              <div className="glass-card">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Répartition par type de client</h2>
                  <p className="text-xs text-muted-foreground">Part de la consommation globale</p>
                </div>
                <div className="relative mt-4 h-72">
                  <ConsumptionDoughnutChart />
                </div>
              </div>
            </div>

            <div className="glass-card">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Consommation par type de client</h2>
                <p className="text-xs text-muted-foreground">Total en kWh sur la période analysée</p>
              </div>
              <div className="relative mt-4 h-64 w-full">
                <ConsumptionBarChart />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="details">
          <ConsumptionsTable />
        </TabsContent>

        <TabsContent value="statistics">
          <ConsumptionStatisticsTable />
        </TabsContent>

        <TabsContent value="alerts">
          <ConsumptionAlertsList />
        </TabsContent>
      </Tabs>
    </div>
  );
}