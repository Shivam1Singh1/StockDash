import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Stock, StockData } from '@/types/stock';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { TrendingUp, TrendingDown, BarChart3, Activity } from 'lucide-react';

interface StockChartProps {
  stock: Stock;
  historicalData: StockData[];
}

export const StockChart = ({ stock, historicalData }: StockChartProps) => {
  const chartData = historicalData.map(item => ({
    date: new Date(item.date).toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    price: item.close,
    volume: item.volume / 1000000 // Convert to millions
  }));

  const formatPrice = (value: number) => `₹${value.toFixed(2)}`;
  const formatVolume = (value: number) => `${value.toFixed(1)}M`;

  const minPrice = Math.min(...chartData.map(d => d.price));
  const maxPrice = Math.max(...chartData.map(d => d.price));
  const priceRange = maxPrice - minPrice;
  const yAxisDomain = [
    Math.max(0, minPrice - priceRange * 0.1),
    maxPrice + priceRange * 0.1
  ];

  return (
    <div className="space-y-6">
      {/* Stock Header */}
      <Card className="bg-gradient-primary text-primary-foreground shadow-glow">
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-2xl font-bold">{stock.symbol}</CardTitle>
              <p className="text-primary-foreground/80">{stock.name}</p>
            </div>
            <div className="text-right">
              <div className="text-3xl font-bold">₹{stock.price.toFixed(2)}</div>
              <div className="flex items-center gap-2">
                {stock.change >= 0 ? (
                  <TrendingUp className="h-4 w-4" />
                ) : (
                  <TrendingDown className="h-4 w-4" />
                )}
                <span className="font-semibold">
                  {stock.change >= 0 ? '+' : ''}₹{stock.change.toFixed(2)} ({stock.changePercent.toFixed(2)}%)
                </span>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="pt-0">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
            <div>
              <p className="text-primary-foreground/70">Volume</p>
              <p className="font-semibold">{(stock.volume / 1000000).toFixed(1)}M</p>
            </div>
            <div>
              <p className="text-primary-foreground/70">Market Cap</p>
              <p className="font-semibold">{stock.marketCap}</p>
            </div>
            <div>
              <p className="text-primary-foreground/70">52W High</p>
              <p className="font-semibold">₹{stock.high52Week.toFixed(2)}</p>
            </div>
            <div>
              <p className="text-primary-foreground/70">52W Low</p>
              <p className="font-semibold">₹{stock.low52Week.toFixed(2)}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Price Chart */}
      <Card className="shadow-elevation">
        <CardHeader>
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-primary" />
            <CardTitle>Price Chart (30 Days)</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-80">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop 
                      offset="0%" 
                      stopColor={stock.change >= 0 ? 'hsl(var(--success))' : 'hsl(var(--destructive))'} 
                      stopOpacity={0.3} 
                    />
                    <stop 
                      offset="100%" 
                      stopColor={stock.change >= 0 ? 'hsl(var(--success))' : 'hsl(var(--destructive))'} 
                      stopOpacity={0.05} 
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  domain={yAxisDomain}
                  tickFormatter={formatPrice}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))'
                  }}
                  formatter={(value, name) => [formatPrice(value as number), 'Price']}
                />
                <Area
                  type="monotone"
                  dataKey="price"
                  stroke={stock.change >= 0 ? 'hsl(var(--success))' : 'hsl(var(--destructive))'}
                  strokeWidth={2}
                  fill="url(#priceGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>

      {/* Volume Chart */}
      <Card className="shadow-elevation">
        <CardHeader>
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-primary" />
            <CardTitle>Trading Volume</CardTitle>
          </div>
        </CardHeader>
        <CardContent>
          <div className="h-40">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="volumeGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.3} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={0.05} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                <XAxis 
                  dataKey="date" 
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <YAxis 
                  tickFormatter={formatVolume}
                  stroke="hsl(var(--muted-foreground))"
                  fontSize={12}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: 'hsl(var(--card))',
                    border: '1px solid hsl(var(--border))',
                    borderRadius: '8px',
                    color: 'hsl(var(--foreground))'
                  }}
                  formatter={(value, name) => [formatVolume(value as number), 'Volume']}
                />
                <Area
                  type="monotone"
                  dataKey="volume"
                  stroke="hsl(var(--primary))"
                  strokeWidth={2}
                  fill="url(#volumeGradient)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};