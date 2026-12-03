import { useMemo } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Activity, BarChart3 } from 'lucide-react';
import { Range, RANGES, Stock, StockData } from '@/types/stock';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { ChangeBadge } from '@/components/ChangeBadge';
import { usePriceFlash } from '@/hooks/usePriceFlash';
import {
  formatChartDate,
  formatMarketCap,
  formatPrice,
  formatPriceAxis,
  formatTooltipDate,
  formatVolume,
  formatVolumeAxis,
  rangePosition,
} from '@/lib/format';
import { cn } from '@/lib/utils';

interface StockChartProps {
  stock: Stock;
  historicalData: StockData[];
  range: Range;
  onRangeChange: (range: Range) => void;
}

interface Point {
  date: string;
  price: number;
  /** Volume in lakh, which is what the axis is labelled in. */
  volumeLakh: number;
  volume: number;
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: { payload: Point }[];
}

const ChartTooltip = ({ active, payload }: ChartTooltipProps) => {
  const point = payload?.[0]?.payload;
  if (!active || !point) return null;

  return (
    <div className="surface rounded-md px-3 py-2 shadow-raised">
      <p className="text-[11px] text-muted-foreground">
        {formatTooltipDate(point.date)}
      </p>
      <p className="tabular mt-0.5 text-sm font-semibold">
        {formatPrice(point.price)}
      </p>
      <p className="tabular text-[11px] text-muted-foreground">
        Volume {formatVolume(point.volume)}
      </p>
    </div>
  );
};

const CHART_MARGIN = { top: 8, right: 8, left: 0, bottom: 0 };

export const StockChart = ({
  stock,
  historicalData,
  range,
  onRangeChange,
}: StockChartProps) => {
  const flash = usePriceFlash(stock.price);
  const isLongRange = range === '6M' || range === '1Y';

  const points = useMemo<Point[]>(() => {
    if (historicalData.length === 0) return [];
    const lastIndex = historicalData.length - 1;

    return historicalData.map((candle, index) => ({
      date: candle.date,
      // The newest candle tracks the live quote so the chart and the headline
      // price can never disagree.
      price: index === lastIndex ? stock.price : candle.close,
      volume: candle.volume,
      volumeLakh: candle.volume / 1e5,
    }));
  }, [historicalData, stock.price]);

  const stats = useMemo(() => {
    if (points.length === 0) return null;

    let low = points[0].price;
    let high = points[0].price;
    points.forEach(({ price }) => {
      if (price < low) low = price;
      if (price > high) high = price;
    });

    const first = points[0].price;
    const last = points[points.length - 1].price;
    const pad = (high - low) * 0.12 || Math.max(high * 0.01, 1);

    return {
      low,
      high,
      periodChange: last - first,
      periodChangePercent: first ? ((last - first) / first) * 100 : 0,
      domain: [Math.max(0, low - pad), high + pad] as [number, number],
    };
  }, [points]);

  const session = useMemo(() => {
    const candle = historicalData[historicalData.length - 1];
    if (!candle) return null;

    return {
      open: candle.open,
      high: Math.max(candle.high, stock.price),
      low: Math.min(candle.low, stock.price),
    };
  }, [historicalData, stock.price]);

  const monthTicks = useMemo(() => {
    if (!isLongRange || historicalData.length === 0) return undefined;

    const seen = new Set<string>();
    return historicalData.reduce<string[]>((ticks, { date }) => {
      const month = date.slice(0, 7);
      if (!seen.has(month)) {
        seen.add(month);
        ticks.push(date);
      }
      return ticks;
    }, []);
  }, [isLongRange, historicalData]);

  const isGaining = (stats?.periodChange ?? stock.change) >= 0;
  const seriesColor = isGaining ? 'hsl(var(--success))' : 'hsl(var(--destructive))';
  const bandPosition = rangePosition(stock.price, stock.low52Week, stock.high52Week);

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Quote header */}
      <Card className="surface sheen edge overflow-hidden">
        <CardContent className="p-4 sm:p-6">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-xl font-semibold tracking-tight sm:text-2xl">
                  {stock.symbol}
                </h2>
                <span className="rounded border border-border/70 bg-muted/60 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-muted-foreground">
                  {stock.sector}
                </span>
                <span className="rounded border border-primary/30 bg-primary/10 px-1.5 py-px text-[10px] font-medium uppercase tracking-wide text-primary">
                  NSE
                </span>
              </div>
              <p className="mt-1 truncate text-sm text-muted-foreground">
                {stock.name}
              </p>
            </div>

            <div className="sm:text-right">
              <p
                className={cn(
                  'tabular inline-block rounded-md px-1.5 text-3xl font-semibold leading-none tracking-tight sm:text-4xl',
                  flash === 'up' && 'animate-flash-gain',
                  flash === 'down' && 'animate-flash-loss',
                )}
              >
                {formatPrice(stock.price)}
              </p>
              <div className="mt-2 flex flex-wrap items-center gap-2 sm:justify-end">
                <ChangeBadge
                  change={stock.change}
                  changePercent={stock.changePercent}
                  showAbsolute
                  size="lg"
                />
                <span className="text-xs text-muted-foreground">
                  vs prev. close {formatPrice(stock.previousClose)}
                </span>
              </div>
            </div>
          </div>

          {/* 52-week band */}
          <div className="mt-5">
            <div className="tabular flex items-center justify-between text-[11px] text-muted-foreground">
              <span>52W low {formatPrice(stock.low52Week)}</span>
              <span>52W high {formatPrice(stock.high52Week)}</span>
            </div>
            <div
              className="relative mt-1.5 h-1.5 rounded-full bg-muted"
              role="img"
              aria-label={`Price sits ${bandPosition.toFixed(0)}% up its 52-week range`}
            >
              <span
                className="absolute inset-y-0 left-0 rounded-full bg-gradient-primary transition-all duration-500 ease-smooth"
                style={{ width: `${bandPosition}%` }}
              />
              <span
                className="absolute top-1/2 h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-primary shadow-glow transition-all duration-500 ease-smooth"
                style={{ left: `${bandPosition}%` }}
              />
            </div>
          </div>

          <dl className="mt-5 grid grid-cols-2 gap-4 border-t border-border/60 pt-4 sm:grid-cols-3 lg:grid-cols-6">
            {[
              { label: 'Open', value: session ? formatPrice(session.open) : '—' },
              { label: 'Day high', value: session ? formatPrice(session.high) : '—' },
              { label: 'Day low', value: session ? formatPrice(session.low) : '—' },
              { label: 'Volume', value: formatVolume(stock.volume) },
              { label: 'Market cap', value: formatMarketCap(stock.marketCapCr) },
              {
                label: `${range} range`,
                value: stats
                  ? `${formatPriceAxis(stats.low)} – ${formatPriceAxis(stats.high)}`
                  : '—',
              },
            ].map(({ label, value }) => (
              <div key={label}>
                <dt className="text-[11px] uppercase tracking-wider text-muted-foreground">
                  {label}
                </dt>
                <dd className="tabular mt-1 text-sm font-semibold">{value}</dd>
              </div>
            ))}
          </dl>
        </CardContent>
      </Card>

      {/* Price + volume */}
      <Card className="surface sheen edge">
        <CardHeader className="gap-3 p-4 pb-0 sm:flex-row sm:items-center sm:justify-between sm:p-6 sm:pb-0">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-primary" aria-hidden="true" />
            <h3 className="text-sm font-semibold sm:text-base">
              Price history
              <span className="ml-2 font-normal text-muted-foreground">
                daily closes
              </span>
            </h3>
            {stats && (
              <ChangeBadge
                change={stats.periodChange}
                changePercent={stats.periodChangePercent}
                size="sm"
                className="ml-1"
              />
            )}
          </div>

          <div
            className="no-scrollbar -mx-1 flex gap-1 overflow-x-auto px-1"
            role="group"
            aria-label="Chart range"
          >
            {RANGES.map((option) => (
              <button
                key={option}
                type="button"
                onClick={() => onRangeChange(option)}
                aria-pressed={range === option}
                className={cn(
                  'shrink-0 rounded-md px-2.5 py-1 text-xs font-semibold transition-colors duration-200',
                  range === option
                    ? 'bg-primary text-primary-foreground shadow-glow'
                    : 'text-muted-foreground hover:bg-accent hover:text-foreground',
                )}
              >
                {option}
              </button>
            ))}
          </div>
        </CardHeader>

        <CardContent className="p-4 pt-4 sm:p-6">
          {points.length === 0 || !stats ? (
            <div className="space-y-3" aria-busy="true" aria-live="polite">
              <Skeleton className="h-64 w-full sm:h-72" />
              <Skeleton className="h-24 w-full sm:h-32" />
              <p className="text-center text-xs text-muted-foreground">
                Building the {range} series…
              </p>
            </div>
          ) : (
            <>
              <div className="h-64 w-full sm:h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={points} margin={CHART_MARGIN} syncId="stock">
                    <defs>
                      <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor={seriesColor} stopOpacity={0.35} />
                        <stop offset="100%" stopColor={seriesColor} stopOpacity={0.02} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid
                      vertical={false}
                      stroke="hsl(var(--border))"
                      strokeOpacity={0.6}
                      strokeDasharray="4 4"
                    />
                    <XAxis
                      dataKey="date"
                      ticks={monthTicks}
                      tickFormatter={(value: string) =>
                        formatChartDate(value, isLongRange)
                      }
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      minTickGap={28}
                      interval="preserveStartEnd"
                    />
                    <YAxis
                      domain={stats.domain}
                      tickFormatter={formatPriceAxis}
                      stroke="hsl(var(--muted-foreground))"
                      tick={{ fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      width={64}
                    />
                    <Tooltip
                      content={<ChartTooltip />}
                      cursor={{ stroke: 'hsl(var(--primary))', strokeDasharray: '4 4' }}
                    />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke={seriesColor}
                      strokeWidth={2}
                      fill="url(#priceGradient)"
                      activeDot={{
                        r: 4,
                        strokeWidth: 2,
                        stroke: 'hsl(var(--background))',
                      }}
                      /* Re-animating on every simulated tick would be noise. */
                      isAnimationActive={false}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-5 border-t border-border/60 pt-4">
                <div className="mb-2 flex items-center gap-2">
                  <BarChart3 className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    Traded volume
                  </h4>
                </div>
                <div className="h-24 w-full sm:h-32">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={points} margin={CHART_MARGIN} syncId="stock">
                      <CartesianGrid
                        vertical={false}
                        stroke="hsl(var(--border))"
                        strokeOpacity={0.5}
                        strokeDasharray="4 4"
                      />
                      <XAxis dataKey="date" hide />
                      <YAxis
                        tickFormatter={formatVolumeAxis}
                        stroke="hsl(var(--muted-foreground))"
                        tick={{ fontSize: 11 }}
                        tickLine={false}
                        axisLine={false}
                        width={64}
                      />
                      <Tooltip
                        content={<ChartTooltip />}
                        cursor={{ fill: 'hsl(var(--primary) / 0.08)' }}
                      />
                      <Bar
                        dataKey="volumeLakh"
                        fill="hsl(var(--primary))"
                        fillOpacity={0.55}
                        radius={[2, 2, 0, 0]}
                        isAnimationActive={false}
                      />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>
    </div>
  );
};
