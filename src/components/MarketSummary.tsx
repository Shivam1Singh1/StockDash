import { useMemo } from 'react';
import { Scale, TrendingDown, TrendingUp } from 'lucide-react';
import { Stock } from '@/types/stock';
import { StatTile } from '@/components/StatTile';
import { formatPercent, formatPrice, formatTurnover } from '@/lib/format';

interface MarketSummaryProps {
  stocks: Stock[];
}

interface Summary {
  gainers: number;
  losers: number;
  unchanged: number;
  avgChange: number;
  turnover: number;
  topGainer: Stock;
  topLoser: Stock;
}

const summarise = (stocks: Stock[]): Summary | null => {
  if (stocks.length === 0) return null;

  let gainers = 0;
  let losers = 0;
  let unchanged = 0;
  let changeSum = 0;
  let turnover = 0;
  let topGainer = stocks[0];
  let topLoser = stocks[0];

  stocks.forEach((stock) => {
    if (stock.change > 0) gainers += 1;
    else if (stock.change < 0) losers += 1;
    else unchanged += 1;

    changeSum += stock.changePercent;
    turnover += stock.price * stock.volume;

    if (stock.changePercent > topGainer.changePercent) topGainer = stock;
    if (stock.changePercent < topLoser.changePercent) topLoser = stock;
  });

  return {
    gainers,
    losers,
    unchanged,
    avgChange: changeSum / stocks.length,
    turnover,
    topGainer,
    topLoser,
  };
};

export const MarketSummary = ({ stocks }: MarketSummaryProps) => {
  const summary = useMemo(() => summarise(stocks), [stocks]);

  if (!summary) {
    return (
      <div className="surface rounded-lg p-6 text-center text-sm text-muted-foreground shadow-elevation">
        No quotes available to summarise.
      </div>
    );
  }

  const { gainers, losers, unchanged, avgChange, turnover, topGainer, topLoser } =
    summary;
  const total = stocks.length;
  const gainShare = (gainers / total) * 100;
  const lossShare = (losers / total) * 100;

  return (
    <section
      aria-label="Market summary"
      className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4"
    >
      <StatTile
        label="Market breadth"
        value={`${gainers} / ${losers}`}
        sub={`${total} tracked · ${unchanged} unchanged`}
        icon={Scale}
        tone="brand"
      >
        <div
          className="flex h-1.5 overflow-hidden rounded-full bg-muted"
          role="img"
          aria-label={`${gainers} advancing, ${losers} declining, ${unchanged} unchanged`}
        >
          <span
            className="bg-success transition-all duration-500 ease-smooth"
            style={{ width: `${gainShare}%` }}
          />
          <span
            className="bg-destructive transition-all duration-500 ease-smooth"
            style={{ width: `${lossShare}%` }}
          />
        </div>
      </StatTile>

      <StatTile
        label="Average move"
        value={formatPercent(avgChange)}
        sub={`Equal-weighted · turnover ${formatTurnover(turnover)}`}
        icon={avgChange >= 0 ? TrendingUp : TrendingDown}
        tone={avgChange >= 0 ? 'gain' : 'loss'}
      />

      <StatTile
        label="Top gainer"
        value={formatPercent(topGainer.changePercent)}
        sub={`${topGainer.symbol} · ${formatPrice(topGainer.price)}`}
        icon={TrendingUp}
        tone="gain"
      />

      <StatTile
        label="Top loser"
        value={formatPercent(topLoser.changePercent)}
        sub={`${topLoser.symbol} · ${formatPrice(topLoser.price)}`}
        icon={TrendingDown}
        tone="loss"
      />
    </section>
  );
};
