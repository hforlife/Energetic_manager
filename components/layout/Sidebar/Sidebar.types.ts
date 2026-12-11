import type { IconType } from 'react-icons';

export interface SidebarNavItem {
  label: string;
  href: string;
  icon: IconType;
  section?: string;
  /** Permission requise pour voir l'élément ; absente = visible pour tous. */
  permission?: string;
}