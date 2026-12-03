import { useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Compass, MoveLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useDocumentTitle } from '@/hooks/useDocumentTitle';
import { mainContentProps } from '@/lib/mainContent';

const NotFound = () => {
  const location = useLocation();

  useDocumentTitle('Page not found');

  useEffect(() => {
    // A mistyped URL is not an application error; keep it out of production logs.
    if (import.meta.env.DEV) {
      console.warn('No route matches', location.pathname);
    }
  }, [location.pathname]);

  return (
    <main
      {...mainContentProps}
      className="flex flex-1 items-center justify-center p-6"
    >
      <div className="surface sheen w-full max-w-md rounded-lg p-8 text-center shadow-elevation animate-fade-up">
        <div className="mx-auto mb-5 flex h-12 w-12 items-center justify-center rounded-full bg-primary/15">
          <Compass className="h-6 w-6 text-primary" aria-hidden="true" />
        </div>
        <p className="text-sm font-semibold uppercase tracking-[0.2em] text-primary">
          404
        </p>
        <h1 className="mt-2 text-2xl">Page not found</h1>
        <p className="mt-2 text-sm text-muted-foreground">
          <code className="rounded bg-muted/60 px-1.5 py-0.5 font-mono text-xs">
            {location.pathname}
          </code>{' '}
          doesn&apos;t match any route in StockDash.
        </p>
        <Button asChild className="mt-6 w-full gap-2">
          <Link to="/">
            <MoveLeft className="h-4 w-4" aria-hidden="true" />
            Back to the dashboard
          </Link>
        </Button>
      </div>
    </main>
  );
};

export default NotFound;
