import { LucideIcon } from 'lucide-react';
import { ReactNode } from 'react';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

type Tone = 'neutral' | 'gain' | 'loss' | 'brand';

interface StatTileProps {
  label: string;
  value: ReactNode;
  sub?: ReactNode;
  icon: LucideIcon;
  tone?: Tone;
  children?: ReactNode;
  className?: string;
}

const toneStyles: Record<Tone, { icon: string; value: string }> = {
  neutral: { icon: 'bg-muted text-muted-foreground', value: 'text-foreground' },
  // The brand tone wears the brushed plate, so the non-semantic tile reads as
  // metal while gain / loss keep the only two hues in the interface.
  brand: { icon: 'metal text-metal-foreground', value: 'text-foreground' },
  gain: { icon: 'bg-success/15 text-success', value: 'text-success' },
  loss: { icon: 'bg-destructive/15 text-destructive', value: 'text-destructive' },
};

/** Reusable KPI tile — one layout for every headline figure on the dashboard. */
export const StatTile = ({
  label,
  value,
  sub,
  icon: Icon,
  tone = 'neutral',
  children,
  className,
}: StatTileProps) => {
  const styles = toneStyles[tone];

  return (
    <Card
      className={cn(
        'surface sheen edge group relative overflow-hidden p-4 transition-all duration-300 ease-smooth hover:-translate-y-0.5 hover:shadow-raised sm:p-5',
        className,
      )}
    >
      <div className="flex items-start justify-between gap-2 sm:gap-3">
        <p className="text-[11px] font-medium uppercase tracking-wider text-muted-foreground sm:text-xs">
          {label}
        </p>
        <span
          className={cn(
            'flex h-7 w-7 shrink-0 items-center justify-center rounded-lg transition-transform duration-300 ease-smooth group-hover:scale-105 sm:h-8 sm:w-8',
            styles.icon,
          )}
        >
          <Icon className="h-4 w-4" aria-hidden="true" />
        </span>
      </div>

      <p
        className={cn(
          'tabular mt-3 text-xl font-semibold leading-none tracking-tight sm:text-2xl',
          styles.value,
        )}
      >
        {value}
      </p>

      {sub && (
        <p className="mt-2 line-clamp-2 text-xs text-muted-foreground">{sub}</p>
      )}

      {children && <div className="mt-3">{children}</div>}
    </Card>
  );
};
