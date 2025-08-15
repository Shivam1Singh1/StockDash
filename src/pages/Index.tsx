import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { StockList } from '@/components/StockList';
import { StockChart } from '@/components/StockChart';
import { MarketSummary } from '@/components/MarketSummary';
import { mockStocks, generateMockHistoricalData } from '@/data/mockStocks';
import { Stock, StockData } from '@/types/stock';
import { BarChart3, TrendingUp } from 'lucide-react';

const Index = () => {
  const [selectedStock, setSelectedStock] = useState<Stock>(mockStocks[0]);
  const [historicalData, setHistoricalData] = useState<StockData[]>([]);
  const [lastUpdate, setLastUpdate] = useState<Date>(new Date());

  // Generate historical data for selected stock
  useEffect(() => {
    if (selectedStock) {
      const data = generateMockHistoricalData(selectedStock.symbol);
      setHistoricalData(data);
    }
  }, [selectedStock]);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      setLastUpdate(new Date());
    }, 30000); // Update every 30 seconds

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="h-8 w-8 bg-gradient-primary rounded-lg flex items-center justify-center">
                <BarChart3 className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl font-bold text-foreground">StockDash</h1>
                <p className="text-xs text-muted-foreground">
                  Last updated: {lastUpdate.toLocaleTimeString()}
                </p>
              </div>
            </div>
            
            <div className="flex items-center gap-2 text-sm text-muted-foreground">
              <div className="h-2 w-2 bg-success rounded-full animate-pulse"></div>
              <span>Live Market Data</span>
            </div>
          </div>
        </div>
      </header>

      <div className="container mx-auto px-4 py-6">
        {/* Market Summary */}
        <MarketSummary stocks={mockStocks} />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Stock List Sidebar */}
          <div className="lg:col-span-1">
            <Card className="h-[calc(100vh-250px)] shadow-elevation">
              <CardHeader className="pb-3">
                <div className="flex items-center gap-2">
                  <TrendingUp className="h-5 w-5 text-primary" />
                  <CardTitle className="text-lg">Stock Watchlist</CardTitle>
                </div>
                <p className="text-sm text-muted-foreground">
                  {mockStocks.length} stocks tracked
                </p>
              </CardHeader>
              <CardContent className="p-3 pt-0">
                <StockList
                  stocks={mockStocks}
                  selectedStock={selectedStock}
                  onStockSelect={setSelectedStock}
                />
              </CardContent>
            </Card>
          </div>

          {/* Main Chart Area */}
          <div className="lg:col-span-3">
            {selectedStock ? (
              <StockChart 
                stock={selectedStock} 
                historicalData={historicalData} 
              />
            ) : (
              <Card className="h-96 flex items-center justify-center shadow-elevation">
                <CardContent className="text-center">
                  <BarChart3 className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Select a Stock</h3>
                  <p className="text-muted-foreground">
                    Choose a stock from the watchlist to view its chart
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Index;
