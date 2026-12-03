import { useCallback, useMemo } from 'react';
import { ListFilter } from 'lucide-react';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Navbar } from '@/components/Navbar';
import { Footer } from '@/components/Footer';
import { MarketSummary } from '@/components/MarketSummary';
import { StockList } from '@/components/StockList';
import { StockChart } from '@/components/StockChart';
import { generateMockHistoricalData, mockStocks } from '@/data/mockStocks';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { useLiveQuotes } from '@/hooks/useLiveQuotes';
import { isOneOf, usePersistentState } from '@/hooks/usePersistentState';
import { formatPrice } from '@/lib/format';
import { mainContentProps } from '@/lib/mainContent';
import { Range, RANGES } from '@/types/stock';

const KNOWN_SYMBOLS: readonly string[] = mockStocks.map((stock) => stock.symbol);

/** A symbol restored from storage is only usable if it is still in the data. */
const isKnownSymbol = (value: unknown): value is string =>
  typeof value === 'string' && KNOWN_SYMBOLS.includes(value);

const isRange = isOneOf(RANGES);

const Index = () => {
  const { stocks, lastTick, isLive, isSuspended, toggleLive } =
    useLiveQuotes(mockStocks);

  const [selectedSymbol, setSelectedSymbol] = usePersistentState<string>(
    'stockdash:symbol',
    mockStocks[0]?.symbol ?? '',
    isKnownSymbol,
  );
  const [range, setRange] = usePersistentState<Range>(
    'stockdash:range',
    '1M',
    isRange,
  );

  const selectedStock = useMemo(
    () => stocks.find((stock) => stock.symbol === selectedSymbol) ?? stocks[0],
    [stocks, selectedSymbol],
  );

  const activeSymbol = selectedStock?.symbol;

  // Keyed on symbol and range only — the series is deterministic, so it is not
  // rebuilt on every price tick.
  const historicalData = useMemo(
    () => (activeSymbol ? generateMockHistoricalData(activeSymbol, range) : []),
    [activeSymbol, range],
  );

  // A background tab still reports the quote being watched.
  useDocumentTitle(
    selectedStock
      ? `${selectedStock.symbol} ${formatPrice(selectedStock.price)}`
      : null,
  );

  const handleSelect = useCallback(
    (symbol: string) => {
      setSelectedSymbol(symbol);
    },
    [setSelectedSymbol],
  );

  return (
    <>
      <Navbar
        lastTick={lastTick}
        isLive={isLive}
        isSuspended={isSuspended}
        onToggleLive={toggleLive}
      />

      <main
        {...mainContentProps}
        className="container flex-1 space-y-5 py-6 sm:space-y-6 sm:py-8"
      >
        <div className="animate-fade-in">
          <h2 className="text-lg font-semibold sm:text-xl">Market overview</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Breadth, turnover and today&apos;s leaders across the tracked basket.
          </p>
        </div>

        <div className="animate-fade-up">
          <MarketSummary stocks={stocks} />
        </div>

        <div className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-12">
          <aside className="lg:col-span-4 xl:col-span-3">
            <Card
              className="surface sheen edge animate-fade-up lg:sticky lg:top-20"
              style={{ animationDelay: '60ms' }}
            >
              <CardHeader className="gap-1 p-4 pb-3 sm:p-5 sm:pb-3">
                <div className="flex items-center gap-2">
                  <ListFilter className="h-4 w-4 text-primary" aria-hidden="true" />
                  <h2 className="text-sm font-semibold sm:text-base">Watchlist</h2>
                </div>
                <p className="text-xs text-muted-foreground">
                  Search, filter by sector and sort the basket.
                </p>
              </CardHeader>
              <CardContent className="p-4 pt-0 sm:p-5 sm:pt-0">
                <StockList
                  stocks={stocks}
                  selectedSymbol={activeSymbol}
                  onStockSelect={handleSelect}
                />
              </CardContent>
            </Card>
          </aside>

          <section className="lg:col-span-8 xl:col-span-9">
            {selectedStock ? (
              <StockChart
                stock={selectedStock}
                historicalData={historicalData}
                range={range}
                onRangeChange={setRange}
              />
            ) : (
              <Card className="surface flex h-80 items-center justify-center text-center shadow-elevation">
                <CardContent className="p-6">
                  <h2 className="text-base font-semibold">No quotes loaded</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    The dataset is empty, so there is nothing to chart.
                  </p>
                </CardContent>
              </Card>
            )}
          </section>
        </div>
      </main>

      <Footer />
    </>
  );
};

export default Index;
