import { KeyboardEvent, memo, useCallback, useMemo, useRef, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import { SECTORS, Stock } from '@/types/stock';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { ChangeBadge } from '@/components/ChangeBadge';
import { usePriceFlash } from '@/hooks/usePriceFlash';
import { isOneOf, usePersistentState } from '@/hooks/usePersistentState';
import { formatMarketCap, formatPrice, formatVolume } from '@/lib/format';
import { cn } from '@/lib/utils';

interface StockListProps {
  stocks: Stock[];
  selectedSymbol?: string;
  onStockSelect: (symbol: string) => void;
}

const SORTS = {
  'change-desc': 'Top gainers',
  'change-asc': 'Top losers',
  'volume-desc': 'Most active',
  'price-desc': 'Price: high → low',
  'symbol-asc': 'Symbol: A → Z',
} as const;

type SortKey = keyof typeof SORTS;

const SORT_KEYS = Object.keys(SORTS) as SortKey[];

const ALL_SECTORS = 'All';

/** Every value the sector filter may legally hold. */
const SECTOR_OPTIONS = [ALL_SECTORS, ...SECTORS] as const;
type SectorOption = (typeof SECTOR_OPTIONS)[number];

const isSortKey = isOneOf(SORT_KEYS);
const isSectorOption = isOneOf(SECTOR_OPTIONS);

const comparators: Record<SortKey, (a: Stock, b: Stock) => number> = {
  'change-desc': (a, b) => b.changePercent - a.changePercent,
  'change-asc': (a, b) => a.changePercent - b.changePercent,
  'volume-desc': (a, b) => b.volume - a.volume,
  'price-desc': (a, b) => b.price - a.price,
  'symbol-asc': (a, b) => a.symbol.localeCompare(b.symbol),
};

/** Marks the row buttons so keyboard navigation can enumerate them. */
const ROW_SELECTOR = 'button[data-stock-row]';

interface StockRowProps {
  stock: Stock;
  isSelected: boolean;
  onSelect: (symbol: string) => void;
}

const StockRow = memo(({ stock, isSelected, onSelect }: StockRowProps) => {
  const flash = usePriceFlash(stock.price);

  return (
    <li>
      <button
        type="button"
        data-stock-row=""
        onClick={() => onSelect(stock.symbol)}
        aria-current={isSelected ? 'true' : undefined}
        className={cn(
          'relative w-full overflow-hidden rounded-lg border p-3 text-left transition-all duration-300 ease-smooth',
          'hover:border-primary/40 hover:bg-accent/40',
          isSelected
            ? 'border-primary/70 bg-primary/10 shadow-glow'
            : 'border-border/70 bg-card/40',
          flash === 'up' && 'animate-flash-gain',
          flash === 'down' && 'animate-flash-loss',
        )}
      >
        {/* Machined rail marking the active row. */}
        {isSelected && (
          <span
            aria-hidden="true"
            className="metal absolute inset-y-2 left-0 w-[3px] rounded-full"
          />
        )}

        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="truncate text-sm font-semibold">{stock.symbol}</span>
              <span className="shrink-0 rounded border border-border/70 bg-muted/60 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                {stock.sector}
              </span>
            </div>
            <p className="mt-0.5 truncate text-xs text-muted-foreground">
              {stock.name}
            </p>
          </div>

          <div className="shrink-0 text-right">
            <p className="tabular text-sm font-semibold">{formatPrice(stock.price)}</p>
            <ChangeBadge
              change={stock.change}
              changePercent={stock.changePercent}
              size="sm"
              className="mt-1"
            />
          </div>
        </div>

        <div className="tabular mt-2.5 flex items-center justify-between border-t border-border/50 pt-2 text-[11px] text-muted-foreground">
          <span>Vol {formatVolume(stock.volume)}</span>
          <span>{formatMarketCap(stock.marketCapCr)}</span>
        </div>
      </button>
    </li>
  );
});

StockRow.displayName = 'StockRow';

export const StockList = ({
  stocks,
  selectedSymbol,
  onStockSelect,
}: StockListProps) => {
  // The search box is deliberately *not* persisted: a stale query from a
  // previous visit would open as a broken, half-empty watchlist. Sort and
  // sector are standing preferences, so those are kept.
  const [query, setQuery] = useState('');
  const [sector, setSector] = usePersistentState<SectorOption>(
    'stockdash:sector',
    ALL_SECTORS,
    isSectorOption,
  );
  const [sortKey, setSortKey] = usePersistentState<SortKey>(
    'stockdash:sort',
    'change-desc',
    isSortKey,
  );

  const listRef = useRef<HTMLUListElement>(null);

  // Sector options come from the data, so the filter stays correct as the
  // dataset grows.
  const sectors = useMemo<SectorOption[]>(
    () => [ALL_SECTORS, ...[...new Set(stocks.map((s) => s.sector))].sort()],
    [stocks],
  );

  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return stocks
      .filter((stock) => {
        const matchesSector = sector === ALL_SECTORS || stock.sector === sector;
        const matchesQuery =
          needle.length === 0 ||
          stock.symbol.toLowerCase().includes(needle) ||
          stock.name.toLowerCase().includes(needle);
        return matchesSector && matchesQuery;
      })
      .sort(comparators[sortKey]);
  }, [stocks, query, sector, sortKey]);

  const isFiltered = query.trim().length > 0 || sector !== ALL_SECTORS;

  const clearFilters = () => {
    setQuery('');
    setSector(ALL_SECTORS);
  };

  const handleKeyDown = useCallback((event: KeyboardEvent<HTMLUListElement>) => {
    const { key } = event;
    if (key !== 'ArrowDown' && key !== 'ArrowUp' && key !== 'Home' && key !== 'End') {
      return;
    }

    const rows = Array.from(
      listRef.current?.querySelectorAll<HTMLButtonElement>(ROW_SELECTOR) ?? [],
    );
    if (rows.length === 0) return;

    const current = rows.indexOf(document.activeElement as HTMLButtonElement);
    // Focus is somewhere else in the list (or nowhere) — leave the event alone
    // so it still scrolls the container.
    if (current === -1) return;

    event.preventDefault();

    const next =
      key === 'Home'
        ? 0
        : key === 'End'
          ? rows.length - 1
          : key === 'ArrowDown'
            ? Math.min(rows.length - 1, current + 1)
            : Math.max(0, current - 1);

    rows[next]?.focus();
  }, []);

  return (
    <div className="flex min-h-0 flex-col gap-3">
      <div className="space-y-3">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
            aria-hidden="true"
          />
          <Input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search symbol or company"
            aria-label="Search the watchlist"
            className="h-10 rounded-lg border-border/70 bg-background/50 pl-9 pr-9 text-sm"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery('')}
              aria-label="Clear search"
              className="absolute right-2 top-1/2 flex h-6 w-6 -translate-y-1/2 items-center justify-center rounded-md text-muted-foreground transition-colors hover:bg-accent hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <SlidersHorizontal
            className="h-4 w-4 shrink-0 text-muted-foreground"
            aria-hidden="true"
          />
          <Select value={sortKey} onValueChange={(value) => setSortKey(value as SortKey)}>
            <SelectTrigger
              aria-label="Sort the watchlist"
              className="h-9 border-border/70 bg-background/50 text-xs"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {Object.entries(SORTS).map(([value, label]) => (
                <SelectItem key={value} value={value} className="text-xs">
                  {label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div
          className="flex flex-wrap gap-1.5"
          role="group"
          aria-label="Filter by sector"
        >
          {sectors.map((option) => (
            <button
              key={option}
              type="button"
              onClick={() => setSector(option)}
              aria-pressed={sector === option}
              className={cn(
                'shrink-0 rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors duration-200',
                sector === option
                  ? 'border-primary/60 bg-primary/15 text-primary'
                  : 'border-border/70 bg-background/40 text-muted-foreground hover:border-border hover:text-foreground',
              )}
            >
              {option}
            </button>
          ))}
        </div>
      </div>

      <div className="flex items-baseline justify-between gap-2 text-xs text-muted-foreground">
        <p>
          Showing {visible.length} of {stocks.length} stocks
        </p>
        <p className="hidden shrink-0 text-[11px] opacity-70 sm:block">
          ↑↓ to browse
        </p>
      </div>

      {visible.length === 0 ? (
        <div className="rounded-lg border border-dashed border-border/70 p-6 text-center">
          <p className="text-sm font-medium">No matching stocks</p>
          <p className="mt-1 text-xs text-muted-foreground">
            Try a different symbol or sector.
          </p>
          <Button variant="outline" size="sm" className="mt-4" onClick={clearFilters}>
            Clear filters
          </Button>
        </div>
      ) : (
        <ul
          ref={listRef}
          onKeyDown={handleKeyDown}
          role="list"
          aria-label="Stock watchlist"
          className="-mr-1 max-h-[22rem] space-y-2 overflow-y-auto pr-1 lg:max-h-[calc(100vh-21rem)]"
        >
          {visible.map((stock) => (
            <StockRow
              key={stock.symbol}
              stock={stock}
              isSelected={stock.symbol === selectedSymbol}
              onSelect={onStockSelect}
            />
          ))}
        </ul>
      )}

      {isFiltered && visible.length > 0 && (
        <Button
          variant="ghost"
          size="sm"
          onClick={clearFilters}
          className="h-8 self-start text-xs text-muted-foreground"
        >
          Clear filters
        </Button>
      )}
    </div>
  );
};
