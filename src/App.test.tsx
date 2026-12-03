import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ThemeProvider } from 'next-themes';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { TooltipProvider } from '@/components/ui/tooltip';
import { ErrorBoundary } from '@/components/ErrorBoundary';
import { SkipToContent } from '@/components/SkipToContent';
import { MAIN_CONTENT_ID } from '@/lib/mainContent';
import { ThemeToggle } from '@/components/ThemeToggle';
import Index from './pages/Index';
import NotFound from './pages/NotFound';

/** The routed tree exactly as `App` composes it, minus the BrowserRouter. */
const renderApp = (route: string) => ({
  user: userEvent.setup(),
  ...render(
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
      <TooltipProvider delayDuration={0}>
        <ErrorBoundary>
          <MemoryRouter initialEntries={[route]}>
            <SkipToContent />
            <Routes>
              <Route path="/" element={<Index />} />
              <Route path="*" element={<NotFound />} />
            </Routes>
          </MemoryRouter>
        </ErrorBoundary>
      </TooltipProvider>
    </ThemeProvider>,
  ),
});

describe('routing', () => {
  it('renders the dashboard at the root', () => {
    renderApp('/');
    expect(screen.getByRole('heading', { name: /market overview/i })).toBeInTheDocument();
  });

  it.each(['/nope', '/deep/unknown/path', '/index.html'])(
    'renders the 404 page at %s',
    (route) => {
      renderApp(route);
      expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument();
      expect(document.title).toMatch(/page not found/i);
    },
  );

  it('names the path that did not match', () => {
    renderApp('/missing-page');
    expect(screen.getByText('/missing-page')).toBeInTheDocument();
  });

  it('returns to the dashboard from the 404 page without a full reload', async () => {
    const { user } = renderApp('/nope');
    await user.click(screen.getByRole('link', { name: /back to the dashboard/i }));

    expect(screen.getByRole('heading', { name: /market overview/i })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /page not found/i })).not.toBeInTheDocument();
  });
});

describe('skip to content', () => {
  it('is the first thing in the tab order and targets the page main', async () => {
    const { user } = renderApp('/');
    await user.tab();

    const link = screen.getByRole('link', { name: /skip to dashboard/i });
    expect(document.activeElement).toBe(link);
    expect(link).toHaveAttribute('href', `#${MAIN_CONTENT_ID}`);
    expect(document.getElementById(MAIN_CONTENT_ID)).toBeInstanceOf(HTMLElement);
  });

  it('is visually hidden until it is focused', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: /skip to dashboard/i })).toHaveClass('sr-only');
  });

  it('carries an explicit tabindex so Safari keeps it in the tab order', () => {
    renderApp('/');
    expect(screen.getByRole('link', { name: /skip to dashboard/i })).toHaveAttribute(
      'tabindex',
      '0',
    );
  });

  it('gives main a focus target so activating the link moves focus', () => {
    renderApp('/');
    expect(document.getElementById(MAIN_CONTENT_ID)).toHaveAttribute('tabindex', '-1');
  });

  it('points at the 404 page main too', () => {
    renderApp('/nope');
    expect(document.getElementById(MAIN_CONTENT_ID)).toBeInstanceOf(HTMLElement);
  });
});

describe('theme switching', () => {
  const renderToggle = () => ({
    user: userEvent.setup(),
    ...render(
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <TooltipProvider delayDuration={0}>
          <ThemeToggle />
        </TooltipProvider>
      </ThemeProvider>,
    ),
  });

  it('offers day, night and system', () => {
    renderToggle();
    for (const name of [/day theme/i, /night theme/i, /follow system theme/i]) {
      expect(screen.getByRole('button', { name })).toBeInTheDocument();
    }
  });

  it('puts the chosen theme on the document element', async () => {
    const { user } = renderToggle();

    await user.click(screen.getByRole('button', { name: /day theme/i }));
    await waitFor(() => expect(document.documentElement).toHaveClass('light'));

    await user.click(screen.getByRole('button', { name: /night theme/i }));
    await waitFor(() => expect(document.documentElement).toHaveClass('dark'));
  });

  it('can return to following the system, which a two-state toggle could not', async () => {
    const { user } = renderToggle();

    await user.click(screen.getByRole('button', { name: /day theme/i }));
    await waitFor(() =>
      expect(screen.getByRole('button', { name: /day theme/i })).toHaveAttribute(
        'aria-pressed',
        'true',
      ),
    );

    await user.click(screen.getByRole('button', { name: /follow system theme/i }));
    await waitFor(() =>
      expect(
        screen.getByRole('button', { name: /follow system theme/i }),
      ).toHaveAttribute('aria-pressed', 'true'),
    );
  });

  it('marks exactly one state as pressed', async () => {
    const { user } = renderToggle();
    await user.click(screen.getByRole('button', { name: /day theme/i }));

    await waitFor(() => {
      const pressed = screen
        .getAllByRole('button')
        .filter((b) => b.getAttribute('aria-pressed') === 'true');
      expect(pressed).toHaveLength(1);
    });
  });
});

describe('error boundary', () => {
  const Boom = () => {
    throw new Error('chart exploded');
  };

  const silenceExpectedError = () => {
    const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
    const swallow = (event: ErrorEvent) => event.preventDefault();
    window.addEventListener('error', swallow);
    return () => {
      window.removeEventListener('error', swallow);
      spy.mockRestore();
    };
  };

  it('shows a recoverable message instead of a blank page', () => {
    const restore = silenceExpectedError();
    render(
      <ErrorBoundary>
        <Boom />
      </ErrorBoundary>,
    );

    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument();
    expect(screen.getByText(/chart exploded/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /try again/i })).toBeInTheDocument();
    restore();
  });

  it('recovers without a reload when Try again is pressed', async () => {
    const restore = silenceExpectedError();
    const user = userEvent.setup();

    let shouldThrow = true;
    const Flaky = () => {
      if (shouldThrow) throw new Error('transient');
      return <p>recovered</p>;
    };

    render(
      <ErrorBoundary>
        <Flaky />
      </ErrorBoundary>,
    );
    expect(screen.getByRole('heading', { name: /something went wrong/i })).toBeInTheDocument();

    shouldThrow = false;
    await user.click(screen.getByRole('button', { name: /try again/i }));

    expect(screen.getByText('recovered')).toBeInTheDocument();
    restore();
  });

  it('renders its children when nothing throws', () => {
    render(
      <ErrorBoundary>
        <p>all good</p>
      </ErrorBoundary>,
    );
    expect(screen.getByText('all good')).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: /something went wrong/i })).not.toBeInTheDocument();
  });
});
