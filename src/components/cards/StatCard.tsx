import React from 'react';
import { LucideIcon, ArrowUpRight } from 'lucide-react';
import { Card } from './Card';
import { cn } from '../../utils/cn';

interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  delta?: string;
  icon: LucideIcon;
  accentColor?: 'indigo' | 'cyan' | 'emerald' | 'amber';
}

const accentMap = {
  indigo: {
    iconBg: 'bg-indigo-500/15 text-indigo-400 border-indigo-500/30',
    bar: 'from-indigo-500 to-cyan-400',
  },
  cyan: {
    iconBg: 'bg-cyan-500/15 text-cyan-400 border-cyan-500/30',
    bar: 'from-cyan-500 to-emerald-400',
  },
  emerald: {
    iconBg: 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30',
    bar: 'from-emerald-500 to-teal-400',
  },
  amber: {
    iconBg: 'bg-amber-500/15 text-amber-400 border-amber-500/30',
    bar: 'from-amber-500 to-orange-400',
  },
};

export const StatCard: React.FC<StatCardProps> = ({
  title,
  value,
  subtitle,
  delta,
  icon: Icon,
  accentColor = 'indigo',
}) => {
  const styles = accentMap[accentColor];

  return (
    <Card hoverGlow className="overflow-hidden group">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
            {title}
          </p>
          <div className="mt-2 flex items-baseline gap-2.5">
            <h3 className="text-2xl sm:text-3xl font-bold tracking-tight text-white">
              {value}
            </h3>
            {delta && (
              <span className="inline-flex items-center text-xs font-semibold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-1.5 py-0.5 rounded-md">
                <ArrowUpRight className="w-3 h-3 mr-0.5" />
                {delta}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs text-slate-400">{subtitle}</p>
        </div>

        <div
          className={cn(
            'p-3 rounded-xl border transition-transform duration-300 group-hover:scale-105',
            styles.iconBg
          )}
        >
          <Icon className="w-5 h-5" />
        </div>
      </div>

      <div className="mt-4 h-1 w-full bg-slate-800/80 rounded-full overflow-hidden">
        <div
          className={cn(
            'h-full w-3/4 rounded-full bg-gradient-to-r transition-all duration-500 group-hover:w-full',
            styles.bar
          )}
        />
      </div>
    </Card>
  );
};

