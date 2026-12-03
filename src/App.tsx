import { ThemeProvider } from 'next-themes';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SkipToContent } from '@/components/SkipToContent';
import Index from './pages/Index';
import NotFound from './pages/NotFound';

const App = () => (
  <ThemeProvider
    attribute="class"
    defaultTheme="system"
    enableSystem
    disableTransitionOnChange
  >
    <TooltipProvider delayDuration={200}>
      <ErrorBoundary>
        <BrowserRouter>
          <SkipToContent />
          <Routes>
            <Route path="/" element={<Index />} />
            {/* Add any new route above the catch-all. */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </ErrorBoundary>
    </TooltipProvider>
  </ThemeProvider>
);

export default App;
