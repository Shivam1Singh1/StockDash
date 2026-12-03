import { Activity, Pause, Play } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import { ThemeToggle } from '@/components/ThemeToggle';
import { useMarketStatus } from '@/hooks/useMarketStatus';
import { formatClock } from '@/lib/format';
import { cn } from '@/lib/utils';

interface NavbarProps {
  lastTick: Date;
  isLive: boolean;
  isSuspended: boolean;
  onToggleLive: () => void;
}

const phaseStyles = {
  open: { dot: 'bg-success', ring: 'animate-pulse-ring', text: 'text-success' },
  'pre-open': { dot: 'bg-warning', ring: '', text: 'text-warning' },
  closed: { dot: 'bg-muted-foreground', ring: '', text: 'text-muted-foreground' },
  weekend: { dot: 'bg-muted-foreground', ring: '', text: 'text-muted-foreground' },
} as const;

export const Navbar = ({
  lastTick,
  isLive,
  isSuspended,
  onToggleLive,
}: NavbarProps) => {
  const market = useMarketStatus();
  const phase = phaseStyles[market.phase];

  const feedLabel = !isLive
    ? 'Feed paused'
    : isSuspended
      ? 'Feed idle while this tab is in the background'
      : `Last tick ${formatClock(lastTick)}`;

  return (
    <header className="surface sheen sticky top-0 z-40 border-x-0 border-t-0 border-b border-border/70">
      <div className="container flex h-16 items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <span className="metal metal-sweep flex h-9 w-9 shrink-0 items-center justify-center rounded-xl">
            <Activity
              className="relative z-10 h-5 w-5 text-metal-foreground"
              aria-hidden="true"
            />
          </span>
          <div className="min-w-0">
            <h1 className="metal-text truncate text-base font-semibold leading-tight sm:text-lg">
              StockDash
            </h1>
            <p className="hidden truncate text-xs text-muted-foreground sm:block">
              NSE equities · simulated feed
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <Tooltip>
            <TooltipTrigger asChild>
              <div
                className="flex items-center gap-2 rounded-full border border-border/70 bg-background/40 px-2.5 py-1.5 sm:px-3"
                role="status"
              >
                <span className="relative flex h-2 w-2 shrink-0">
                  <span
                    className={cn(
                      'h-2 w-2 rounded-full',
                      phase.dot,
                      market.isOpen && phase.ring,
                    )}
                  />
                </span>
                <span
                  className={cn(
                    'hidden text-xs font-medium sm:inline',
                    phase.text,
                  )}
                >
                  {market.label}
                </span>
                <span className="tabular hidden text-xs text-muted-foreground md:inline">
                  {market.istTime} IST
                </span>
              </div>
            </TooltipTrigger>
            <TooltipContent>
              {market.label} · NSE trades 09:15–15:30 IST, Mon–Fri
            </TooltipContent>
          </Tooltip>

          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="sm"
                onClick={onToggleLive}
                aria-pressed={isLive}
                aria-label={
                  isLive ? 'Pause the simulated feed' : 'Resume the simulated feed'
                }
                className="h-9 gap-2 rounded-full border border-border/70 bg-background/40 px-2.5 text-muted-foreground hover:text-foreground sm:px-3"
              >
                {isLive ? (
                  <Pause className="h-3.5 w-3.5" aria-hidden="true" />
                ) : (
                  <Play className="h-3.5 w-3.5" aria-hidden="true" />
                )}
                <span className="tabular hidden text-xs font-medium sm:inline">
                  {isLive && !isSuspended ? formatClock(lastTick) : isLive ? 'Idle' : 'Paused'}
                </span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              {isLive ? 'Pause the simulated feed' : 'Resume the simulated feed'} ·{' '}
              {feedLabel}
            </TooltipContent>
          </Tooltip>

          <ThemeToggle />
        </div>
      </div>
    </header>
  );
};
