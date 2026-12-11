import type { IconType } from 'react-icons';
import { FiArrowDownRight, FiArrowUpRight } from 'react-icons/fi';
import { cn } from '@/lib/utils/cn';

export interface StatCardProps {
  label: string;
  value: string | number;
  icon: IconType;
  trend?: { value: string; positive?: boolean };
}

export function StatCard({ label, value, icon: IconComponent, trend }: StatCardProps) {
  const trendClass =
    trend?.positive === true
      ? 'text-success'
      : trend?.positive === false
        ? 'text-danger'
        : 'text-muted-foreground';

  return (
    <div className="glass-card flex items-start justify-between gap-4">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-muted-foreground">{label}</p>
        <p className="mt-2 text-3xl font-bold tracking-tight text-foreground">{value}</p>
        {trend && (
          <p className={cn('mt-2 flex items-center gap-1 text-xs font-medium', trendClass)}>
            {trend.positive !== undefined && (
              <>
                {trend.positive ? (
                  <FiArrowUpRight size={14} />
                ) : (
                  <FiArrowDownRight size={14} />
                )}
              </>
            )}
            <span>{trend.value}</span>
          </p>
        )}
      </div>
      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-secondary/12 text-secondary ring-1 ring-secondary/20">
        <IconComponent size={20} />
      </div>
    </div>
  );
}