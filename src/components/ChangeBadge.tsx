import { ArrowDownRight, ArrowUpRight, Minus } from 'lucide-react';
import { cn } from '@/lib/utils';
import { formatChange, formatPercent } from '@/lib/format';

interface ChangeBadgeProps {
  change: number;
  changePercent: number;
  /** Include the absolute rupee move next to the percentage. */
  showAbsolute?: boolean;
  size?: 'sm' | 'md' | 'lg';
  className?: string;
}

const sizeStyles = {
  sm: 'gap-0.5 px-1.5 py-0.5 text-[11px]',
  md: 'gap-1 px-2 py-1 text-xs',
  lg: 'gap-1.5 px-2.5 py-1 text-sm',
} as const;

const iconSize = { sm: 'h-3 w-3', md: 'h-3.5 w-3.5', lg: 'h-4 w-4' } as const;

/** Single source of truth for how a gain / loss is rendered across the app. */
export const ChangeBadge = ({
  change,
  changePercent,
  showAbsolute = false,
  size = 'md',
  className,
}: ChangeBadgeProps) => {
  const direction = change > 0 ? 'up' : change < 0 ? 'down' : 'flat';
  const Icon =
    direction === 'up' ? ArrowUpRight : direction === 'down' ? ArrowDownRight : Minus;

  return (
    <span
      className={cn(
        'tabular inline-flex items-center rounded-full border font-semibold',
        sizeStyles[size],
        direction === 'up' && 'border-success/25 bg-success/10 text-success',
        direction === 'down' &&
          'border-destructive/25 bg-destructive/10 text-destructive',
        direction === 'flat' && 'border-border bg-muted/60 text-muted-foreground',
        className,
      )}
    >
      <Icon className={iconSize[size]} aria-hidden="true" />
      {showAbsolute && <span>{formatChange(change)}</span>}
      <span>{formatPercent(changePercent)}</span>
    </span>
  );
};
