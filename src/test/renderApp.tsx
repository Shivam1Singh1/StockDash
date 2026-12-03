import { ReactElement } from 'react';
import { ThemeProvider } from 'next-themes';
import { MemoryRouter } from 'react-router-dom';
import { render } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { TooltipProvider } from '@/components/ui/tooltip';

export const renderWithProviders = (
  ui: ReactElement,
  { route = '/' }: { route?: string } = {},
) => ({
  user: userEvent.setup(),
  ...render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider delayDuration={0}>
        <MemoryRouter initialEntries={[route]}>{ui}</MemoryRouter>
      </TooltipProvider>
    </ThemeProvider>,
  ),
});
