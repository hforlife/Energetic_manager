'use client';

import { FiPieChart } from 'react-icons/fi';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { StatisticsKpiCards } from '../components/StatisticsKpiCards';
import {
  ActivityLineChart,
  UsersByRoleBarChart,
  SubscribersByTypePieChart,
  MissionsByStatusBarChart,
  IncidentsByStatusPieChart,
  ReportsByStatusBarChart,
  MetersByStatusBarChart,
} from '../components';

export default function StatisticsScreen() {
  return (
    <div className="space-y-5">
      <div className="flex items-center gap-3">
        <div className="flex h-11 w-11 items-center justify-center rounded-xl shrink-0 bg-secondary/10 text-secondary">
          <FiPieChart className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-xl font-semibold text-foreground">Statistiques</h1>
          <p className="text-sm text-muted-foreground">
            Gestion de reporting — statistiques globales du système
          </p>
        </div>
      </div>

      <Tabs defaultValue="overview">
        <TabsList>
          <TabsTrigger value="overview">Vue d&apos;ensemble</TabsTrigger>
          <TabsTrigger value="details">Détail</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" keepMounted>
          <div className="space-y-4">
            <StatisticsKpiCards />

            <div className="grid gap-4 lg:grid-cols-3">
              <div className="glass-card lg:col-span-2">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Activité du système</h2>
                  <p className="text-xs text-muted-foreground">
                    Missions, incidents et événements d&apos;audit par mois
                  </p>
                </div>
                <div className="relative mt-4 h-72">
                  <ActivityLineChart />
                </div>
              </div>

              <div className="glass-card">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Abonnés par type de client</h2>
                  <p className="text-xs text-muted-foreground">Répartition de la base abonnés</p>
                </div>
                <div className="relative mt-4 h-72">
                  <SubscribersByTypePieChart />
                </div>
              </div>
            </div>

            <div className="glass-card">
              <div>
                <h2 className="text-sm font-semibold text-foreground">Utilisateurs par rôle</h2>
                <p className="text-xs text-muted-foreground">
                  Répartition des comptes selon les rôles
                </p>
              </div>
              <div className="relative mt-4 h-64 w-full">
                <UsersByRoleBarChart />
              </div>
            </div>
          </div>
        </TabsContent>

        <TabsContent value="details" keepMounted>
          <div className="space-y-4">
            <div className="grid gap-4 lg:grid-cols-2">
              <div className="glass-card">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Missions par statut</h2>
                  <p className="text-xs text-muted-foreground">Répartition des missions du parc</p>
                </div>
                <div className="relative mt-4 h-64 w-full">
                  <MissionsByStatusBarChart />
                </div>
              </div>

              <div className="glass-card">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Incidents par statut</h2>
                  <p className="text-xs text-muted-foreground">Répartition des incidents signalés</p>
                </div>
                <div className="relative mt-4 h-64 w-full">
                  <IncidentsByStatusPieChart />
                </div>
              </div>
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
              <div className="glass-card">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Rapports par statut</h2>
                  <p className="text-xs text-muted-foreground">Cycle de validation des rapports</p>
                </div>
                <div className="relative mt-4 h-64 w-full">
                  <ReportsByStatusBarChart />
                </div>
              </div>

              <div className="glass-card">
                <div>
                  <h2 className="text-sm font-semibold text-foreground">Compteurs par statut</h2>
                  <p className="text-xs text-muted-foreground">État du parc de compteurs</p>
                </div>
                <div className="relative mt-4 h-64 w-full">
                  <MetersByStatusBarChart />
                </div>
              </div>
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}