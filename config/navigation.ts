import {
  FiGrid,
  FiMapPin,
  FiUser,
  FiUsers,
  FiArchive,
  FiBell,
  FiSettings,
  FiZap,
  FiBarChart2,
  FiClipboard,
  FiHome,
  FiAlertTriangle,
  FiTool,
  FiFileText,
  FiPieChart,
  FiAlertCircle,
} from 'react-icons/fi';
import type { SidebarNavItem } from '@/components/layout/Sidebar/Sidebar.types';

export const sidebarNavItems: SidebarNavItem[] = [
  { label: 'Tableau de bord', href: '/', icon: FiGrid, section: 'Pilotage', permission: 'dashboard.view' },
  { label: 'Statistiques', href: '/statistiques', icon: FiPieChart, section: 'Pilotage', permission: 'statistics.view' },
  { label: 'Rapports', href: '/rapports', icon: FiFileText, section: 'Pilotage', permission: 'reports.view' },
  { label: 'Journal d\'audit', href: '/audit-logs', icon: FiArchive, section: 'Pilotage', permission: 'audit.view' },

  { label: 'Localisation', href: '/localisation', icon: FiMapPin, section: 'Territoire', permission: 'localisation.view' },
  { label: 'Abonnés', href: '/abonnes', icon: FiUsers, section: 'Territoire', permission: 'subscribers.view' },
  { label: 'Installations', href: '/installations', icon: FiHome, section: 'Territoire', permission: 'installations.view' },

  { label: 'Compteurs', href: '/compteurs', icon: FiZap, section: 'Réseau', permission: 'meters.view' },
  { label: 'Consommations', href: '/consommations', icon: FiBarChart2, section: 'Réseau', permission: 'consumptions.view' },
  { label: 'Incidents', href: '/incidents', icon: FiAlertTriangle, section: 'Réseau', permission: 'incidents.view' },

  { label: 'Missions', href: '/missions', icon: FiClipboard, section: 'Travaux', permission: 'missions.view' },
  { label: 'Inspections', href: '/inspections', icon: FiTool, section: 'Travaux', permission: 'inspection.view' },

  { label: 'Réclamations', href: '/reclamations', icon: FiAlertCircle, section: 'Service', permission: 'complaints.view' },
  { label: 'Notifications', href: '/notifications', icon: FiBell, section: 'Service', permission: 'notifications.view' },

  { label: 'Utilisateurs', href: '/utilisateurs', icon: FiUser, section: 'Administration', permission: 'users.view' },
  { label: 'Documents', href: '/documents', icon: FiFileText, section: 'Administration', permission: 'documents.view' },

  { label: 'Paramètres', href: '/settings', icon: FiSettings, section: 'Système', permission: 'profile.manage' },
];