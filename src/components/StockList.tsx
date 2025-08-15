import { Card } from '@/components/ui/card';
import { Stock } from '@/types/stock';
import { TrendingUp, TrendingDown } from 'lucide-react';

interface StockListProps {
  stocks: Stock[];
  selectedStock?: Stock;
  onStockSelect: (stock: Stock) => void;
}

export const StockList = ({ stocks, selectedStock, onStockSelect }: StockListProps) => {
  return (
    <div className="h-full overflow-y-auto space-y-2 pr-2">
      {stocks.map((stock) => (
        <Card
          key={stock.symbol}
          className={`p-4 cursor-pointer transition-all duration-300 hover:shadow-glow border-border hover:border-primary/50 ${
            selectedStock?.symbol === stock.symbol
              ? 'bg-primary/5 border-primary shadow-glow'
              : 'bg-card hover:bg-accent/50'
          }`}
          onClick={() => onStockSelect(stock)}
        >
          <div className="flex items-center justify-between">
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-foreground text-sm">
                  {stock.symbol}
                </h3>
                {stock.change >= 0 ? (
                  <TrendingUp className="h-3 w-3 text-success" />
                ) : (
                  <TrendingDown className="h-3 w-3 text-destructive" />
                )}
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {stock.name}
              </p>
            </div>
            
            <div className="text-right">
              <p className="font-semibold text-sm text-foreground">
                ₹{stock.price.toFixed(2)}
              </p>
              <div className="flex items-center gap-1">
                <span
                  className={`text-xs font-medium ${
                    stock.change >= 0 ? 'text-success' : 'text-destructive'
                  }`}
                >
                  {stock.change >= 0 ? '+' : ''}
                  {stock.changePercent.toFixed(2)}%
                </span>
              </div>
            </div>
          </div>
          
          <div className="mt-2 pt-2 border-t border-border/50">
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Vol: {(stock.volume / 1000000).toFixed(1)}M</span>
              <span>Cap: {stock.marketCap}</span>
            </div>
          </div>
        </Card>
      ))}
    </div>
  );
};