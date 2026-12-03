import { Monitor, Moon, Sun } from 'lucide-react';
import { LucideIcon } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip';
import {
  THEME_PREFERENCES,
  ThemePreference,
  useThemePreference,
} from '@/hooks/useThemePreference';
import { cn } from '@/lib/utils';

const OPTIONS: Record<ThemePreference, { icon: LucideIcon; label: string }> = {
  light: { icon: Sun, label: 'Day theme' },
  dark: { icon: Moon, label: 'Night theme' },
  system: { icon: Monitor, label: 'Follow system theme' },
};

/** Width of one segment, matched to the thumb travel below. */
const SEGMENT_REM = 1.75;

export const ThemeToggle = () => {
  const { preference, label, nextLabel, cycle, select, mounted } =
    useThemePreference();

  const activeIndex = THEME_PREFERENCES.indexOf(preference);
  const CycleIcon = OPTIONS[preference].icon;

  return (
    <>
      {/* Segmented, sm and up */}
      <div
        role="group"
        aria-label="Colour theme"
        className="relative hidden h-9 items-center gap-0 rounded-full border border-border/70 bg-background/40 p-1 shadow-elevation sm:inline-flex"
      >
        <span
          aria-hidden="true"
          className={cn(
            'metal pointer-events-none absolute left-1 top-1 h-7 w-7 rounded-full transition-transform duration-300 ease-smooth',
            !mounted && 'opacity-0',
          )}
          style={{ transform: `translateX(${activeIndex * SEGMENT_REM}rem)` }}
        />

        {THEME_PREFERENCES.map((option) => {
          const { icon: Icon, label: optionLabel } = OPTIONS[option];
          const isActive = option === preference;

          return (
            <Tooltip key={option}>
              <TooltipTrigger asChild>
                <button
                  type="button"
                  onClick={() => select(option)}
                  aria-pressed={isActive}
                  aria-label={optionLabel}
                  className={cn(
                    'relative z-10 flex h-7 w-7 items-center justify-center rounded-full transition-colors duration-200',
                    isActive
                      ? 'text-metal-foreground'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                >
                  <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </TooltipTrigger>
              <TooltipContent>{optionLabel}</TooltipContent>
            </Tooltip>
          );
        })}
      </div>

      {/* Single cycling button, below sm */}
      <Tooltip>
        <TooltipTrigger asChild>
          <button
            type="button"
            onClick={cycle}
            aria-label={`Theme: ${label}. Switch to ${nextLabel}.`}
            className="metal flex h-9 w-9 items-center justify-center rounded-full text-metal-foreground transition-transform duration-200 active:scale-95 sm:hidden"
          >
            <CycleIcon className="h-4 w-4" aria-hidden="true" />
          </button>
        </TooltipTrigger>
        <TooltipContent>
          {label} · tap for {nextLabel}
        </TooltipContent>
      </Tooltip>
    </>
  );
};
