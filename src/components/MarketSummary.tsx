import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { TrendingUp, TrendingDown, Activity, DollarSign } from 'lucide-react';
import { Stock } from '@/types/stock';

interface MarketSummaryProps {
  stocks: Stock[];
}

export const MarketSummary = ({ stocks }: MarketSummaryProps) => {
  const gainers = stocks.filter(s => s.change > 0).length;
  const losers = stocks.filter(s => s.change < 0).length;
  const totalValue = stocks.reduce((sum, stock) => sum + stock.price, 0);
  const avgChange = stocks.reduce((sum, stock) => sum + stock.changePercent, 0) / stocks.length;

  const topGainer = stocks.reduce((max, stock) => 
    stock.changePercent > max.changePercent ? stock : max
  );
  
  const topLoser = stocks.reduce((min, stock) => 
    stock.changePercent < min.changePercent ? stock : min
  );

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
      <Card className="shadow-elevation">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Market Activity</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{stocks.length}</div>
          <p className="text-xs text-muted-foreground">Total Stocks</p>
          <div className="flex gap-4 mt-2 text-sm">
            <span className="text-success">↑ {gainers}</span>
            <span className="text-destructive">↓ {losers}</span>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-elevation">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Portfolio Value</CardTitle>
          <DollarSign className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">₹{totalValue.toFixed(0)}</div>
          <p className="text-xs text-muted-foreground">Combined Price</p>
          <div className={`flex items-center gap-1 mt-2 text-sm ${
            avgChange >= 0 ? 'text-success' : 'text-destructive'
          }`}>
            {avgChange >= 0 ? (
              <TrendingUp className="h-3 w-3" />
            ) : (
              <TrendingDown className="h-3 w-3" />
            )}
            <span>{avgChange.toFixed(2)}% avg</span>
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-elevation">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Top Gainer</CardTitle>
          <TrendingUp className="h-4 w-4 text-success" />
        </CardHeader>
        <CardContent>
          <div className="text-lg font-bold text-success">
            +{topGainer.changePercent.toFixed(2)}%
          </div>
          <p className="text-xs text-muted-foreground">{topGainer.symbol}</p>
          <div className="text-sm text-muted-foreground mt-1">
            ₹{topGainer.price.toFixed(2)}
          </div>
        </CardContent>
      </Card>

      <Card className="shadow-elevation">
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Top Loser</CardTitle>
          <TrendingDown className="h-4 w-4 text-destructive" />
        </CardHeader>
        <CardContent>
          <div className="text-lg font-bold text-destructive">
            {topLoser.changePercent.toFixed(2)}%
          </div>
          <p className="text-xs text-muted-foreground">{topLoser.symbol}</p>
          <div className="text-sm text-muted-foreground mt-1">
            ₹{topLoser.price.toFixed(2)}
          </div>
        </CardContent>
      </Card>
    </div>
  );
};