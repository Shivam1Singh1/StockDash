import { Activity } from 'lucide-react';

export const Footer = () => (
  <footer className="mt-auto border-t border-border/70 bg-background/40">
    <div className="container flex flex-col gap-4 py-7 sm:flex-row sm:items-center sm:justify-between">
      <div className="flex items-center gap-2.5">
        <span className="metal flex h-7 w-7 items-center justify-center rounded-lg">
          <Activity className="h-4 w-4 text-metal-foreground" aria-hidden="true" />
        </span>
        <div>
          <p className="metal-text text-sm font-semibold leading-tight">StockDash</p>
          <p className="text-xs text-muted-foreground">
            Indian equity market dashboard
          </p>
        </div>
      </div>

      <p className="max-w-md text-xs leading-relaxed text-muted-foreground">
        All figures come from a bundled demo dataset and a simulated price feed.
        Nothing here is live market data or investment advice.
      </p>
    </div>
  </footer>
);
