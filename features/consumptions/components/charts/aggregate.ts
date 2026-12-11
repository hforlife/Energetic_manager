import type { ConsumptionWithLabels } from '../../types/consumption.types';

export interface CustomerTypeSlice {
  customer_type: string;
  label: string;
  value: number;
}

export const customerTypeConfig: Record<string, { label: string }> = {
  PARTICULIER: { label: 'Particulier' },
  ENTREPRISE: { label: 'Entreprise' },
  ADMINISTRATION: { label: 'Administration' },
  ONG: { label: 'ONG' },
};

export function groupConsumptionsByCustomerType(
  consumptions: ConsumptionWithLabels[]
): CustomerTypeSlice[] {
  const totals = new Map<string, number>();
  for (const consumption of consumptions) {
    const type = consumption.customer_type ?? 'AUTRE';
    const total = consumption.consumption_kwh ?? 0;
    totals.set(type, (totals.get(type) ?? 0) + total);
  }

  return Array.from(totals.entries())
    .map(([customer_type, value]) => ({
      customer_type,
      label: customerTypeConfig[customer_type]?.label ?? customer_type,
      value,
    }))
    .sort((a, b) => b.value - a.value);
}