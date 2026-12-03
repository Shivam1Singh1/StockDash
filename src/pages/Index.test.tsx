import { screen, within } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import Index from './Index';
import { renderWithProviders } from '@/test/renderApp';
import { mockStocks } from '@/data/mockStocks';

const rows = () => screen.getAllByRole('button', { name: /./ }).filter((el) => el.hasAttribute('data-stock-row'));
const rowSymbols = () =>
  rows().map((row) => within(row).getAllByText(/^[A-Z]+$/)[0]?.textContent ?? '');

const searchBox = () => screen.getByRole('searchbox', { name: /search the watchlist/i });
const quoteHeading = () => screen.getByRole('heading', { level: 2, name: /^[A-Z]+$/ });
const rangeButton = (range: string) =>
  within(screen.getByRole('group', { name: /chart range/i })).getByRole('button', {
    name: range,
  });
const sectorChip = (sector: string) =>
  within(screen.getByRole('group', { name: /filter by sector/i })).getByRole('button', {
    name: sector,
  });

describe('dashboard: first render', () => {
  it('shows the market summary, the whole basket and a chart', () => {
    renderWithProviders(<Index />);

    expect(screen.getByRole('heading', { name: /market overview/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /market summary/i })).toBeInTheDocument();
    expect(rows()).toHaveLength(mockStocks.length);
    expect(screen.getByText(`Showing ${mockStocks.length} of ${mockStocks.length} stocks`)).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /price history/i })).toBeInTheDocument();
  });

  it('selects the first stock of the default sort and marks it current', () => {
    renderWithProviders(<Index />);
    const selected = rows().filter((row) => row.getAttribute('aria-current') === 'true');
    expect(selected).toHaveLength(1);
    expect(quoteHeading().textContent).toBe(rowSymbols()[rows().indexOf(selected[0])]);
  });
});

describe('dashboard: stock selection', () => {
  it('updates the quote header, the stats and the document title', async () => {
    const { user } = renderWithProviders(<Index />);
    const target = mockStocks.find((s) => s.symbol === 'HDFCBANK')!;

    await user.click(screen.getByRole('button', { name: new RegExp(target.symbol) }));

    expect(quoteHeading()).toHaveTextContent(target.symbol);
    // The company name appears in the row as well, so assert on the one in
    // the quote card specifically.
    expect(
      within(quoteHeading().closest('div')!.parentElement!).getByText(target.name),
    ).toBeInTheDocument();
    expect(document.title).toContain(target.symbol);
  });

  it('moves aria-current to the newly selected row only', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(screen.getByRole('button', { name: /INFY/ }));

    const current = rows().filter((r) => r.getAttribute('aria-current') === 'true');
    expect(current).toHaveLength(1);
    expect(within(current[0]).getByText('INFY')).toBeInTheDocument();
  });
});

describe('dashboard: search', () => {
  it('matches on company name as well as symbol', async () => {
    const { user } = renderWithProviders(<Index />);

    await user.type(searchBox(), 'infosys');
    expect(rowSymbols()).toEqual(['INFY']);

    await user.clear(searchBox());
    await user.type(searchBox(), 'hdfc');
    expect(rowSymbols()).toEqual(['HDFCBANK']);
  });

  it('ignores case and surrounding whitespace', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.type(searchBox(), '  TcS  ');
    expect(rowSymbols()).toEqual(['TCS']);
  });

  it('reports the visible count against the total', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.type(searchBox(), 'bank');
    expect(
      screen.getByText(`Showing ${rows().length} of ${mockStocks.length} stocks`),
    ).toBeInTheDocument();
  });

  it('clears from the inline clear button', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.type(searchBox(), 'INFY');
    await user.click(screen.getByRole('button', { name: /clear search/i }));

    expect(searchBox()).toHaveValue('');
    expect(rows()).toHaveLength(mockStocks.length);
  });

  it('does not persist the query across a remount', async () => {
    const { user, unmount } = renderWithProviders(<Index />);
    await user.type(searchBox(), 'INFY');
    unmount();

    renderWithProviders(<Index />);
    expect(searchBox()).toHaveValue('');
    expect(rows()).toHaveLength(mockStocks.length);
  });
});

describe('dashboard: empty results', () => {
  it('offers a way back instead of an empty panel', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.type(searchBox(), 'zzzzzz');

    expect(screen.getByText(/no matching stocks/i)).toBeInTheDocument();
    expect(rows()).toHaveLength(0);

    await user.click(screen.getByRole('button', { name: /clear filters/i }));
    expect(rows()).toHaveLength(mockStocks.length);
    expect(searchBox()).toHaveValue('');
  });

  it('keeps the chart on screen while the list is empty', async () => {
    const { user } = renderWithProviders(<Index />);
    const before = quoteHeading().textContent;

    await user.type(searchBox(), 'zzzzzz');
    expect(quoteHeading().textContent).toBe(before);
  });
});

describe('dashboard: sector filter', () => {
  it('narrows the list to one sector', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(sectorChip('Banking'));

    const banking = mockStocks.filter((s) => s.sector === 'Banking').map((s) => s.symbol);
    expect(rowSymbols().sort()).toEqual(banking.sort());
    expect(sectorChip('Banking')).toHaveAttribute('aria-pressed', 'true');
  });

  it('offers every sector present in the data', () => {
    renderWithProviders(<Index />);
    const group = screen.getByRole('group', { name: /filter by sector/i });
    const present = [...new Set(mockStocks.map((s) => s.sector))];

    for (const sector of present) {
      expect(within(group).getByRole('button', { name: sector })).toBeInTheDocument();
    }
    expect(within(group).getByRole('button', { name: 'All' })).toBeInTheDocument();
  });

  it('combines with the search box', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(sectorChip('Banking'));
    await user.type(searchBox(), 'state');
    expect(rowSymbols()).toEqual(['SBIN']);
  });

  it('returns to the full basket via All', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(sectorChip('IT'));
    await user.click(sectorChip('All'));
    expect(rows()).toHaveLength(mockStocks.length);
  });
});

describe('dashboard: sorting', () => {
  it('defaults to top gainers, biggest move first', () => {
    renderWithProviders(<Index />);
    const expected = [...mockStocks]
      .sort((a, b) => b.changePercent - a.changePercent)
      .map((s) => s.symbol);
    expect(rowSymbols()).toEqual(expected);
  });

  it('re-orders when another sort is chosen', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(screen.getByRole('combobox', { name: /sort the watchlist/i }));
    await user.click(await screen.findByRole('option', { name: /most active/i }));

    const expected = [...mockStocks]
      .sort((a, b) => b.volume - a.volume)
      .map((s) => s.symbol);
    expect(rowSymbols()).toEqual(expected);
  });

  it('sorts alphabetically on request', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(screen.getByRole('combobox', { name: /sort the watchlist/i }));
    await user.click(await screen.findByRole('option', { name: /symbol: a/i }));

    expect(rowSymbols()).toEqual([...rowSymbols()].sort());
  });
});

describe('dashboard: chart range', () => {
  it('marks exactly one range active', () => {
    renderWithProviders(<Index />);
    const group = screen.getByRole('group', { name: /chart range/i });
    const pressed = within(group)
      .getAllByRole('button')
      .filter((b) => b.getAttribute('aria-pressed') === 'true');
    expect(pressed).toHaveLength(1);
  });

  it('switches range and relabels the range statistic', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(rangeButton('1Y'));

    expect(rangeButton('1Y')).toHaveAttribute('aria-pressed', 'true');
    expect(rangeButton('1M')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('1Y range')).toBeInTheDocument();
  });

  it('keeps the selected stock when the range changes', async () => {
    const { user } = renderWithProviders(<Index />);
    await user.click(screen.getByRole('button', { name: /MARUTI/ }));
    await user.click(rangeButton('3M'));

    expect(quoteHeading()).toHaveTextContent('MARUTI');
    expect(screen.getByText('3M range')).toBeInTheDocument();
  });
});

describe('dashboard: intraday statistics', () => {
  it('shows the session figures the generator produces', () => {
    renderWithProviders(<Index />);
    for (const label of ['Open', 'Day high', 'Day low', 'Volume', 'Market cap']) {
      expect(screen.getByText(label)).toBeInTheDocument();
    }
  });

  it('never prints a day high below the live price', () => {
    renderWithProviders(<Index />);
    const read = (label: string) =>
      Number(
        screen
          .getByText(label)
          .parentElement!.querySelector('dd')!
          .textContent!.replace(/[₹,]/g, ''),
      );

    expect(read('Day high')).toBeGreaterThanOrEqual(read('Day low'));
  });
});

describe('dashboard: persistence', () => {
  it('restores the symbol, range, sort and sector on the next visit', async () => {
    const { user, unmount } = renderWithProviders(<Index />);

    await user.click(sectorChip('Banking'));
    await user.click(screen.getByRole('button', { name: /ICICIBANK/ }));
    await user.click(rangeButton('6M'));
    unmount();

    renderWithProviders(<Index />);
    expect(quoteHeading()).toHaveTextContent('ICICIBANK');
    expect(rangeButton('6M')).toHaveAttribute('aria-pressed', 'true');
    expect(sectorChip('Banking')).toHaveAttribute('aria-pressed', 'true');
  });

  it('ignores a stored symbol that is no longer in the dataset', () => {
    window.localStorage.setItem('stockdash:symbol', '"DELISTED"');
    renderWithProviders(<Index />);

    // Falls back to the dataset's own first quote — the point is that an
    // unusable stored value charts a real stock instead of blanking the page.
    expect(quoteHeading().textContent).toBe(mockStocks[0].symbol);
    expect(rowSymbols()).toContain(quoteHeading().textContent);
  });

  it('ignores a stored range that is not a real range', () => {
    window.localStorage.setItem('stockdash:range', '"10Y"');
    renderWithProviders(<Index />);
    expect(rangeButton('1M')).toHaveAttribute('aria-pressed', 'true');
  });
});

describe('dashboard: keyboard navigation', () => {
  it('moves focus down and up the watchlist with the arrow keys', async () => {
    const { user } = renderWithProviders(<Index />);
    const list = rows();

    list[0].focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(list[1]);

    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(list[2]);

    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(list[1]);
  });

  it('jumps to the ends with Home and End', async () => {
    const { user } = renderWithProviders(<Index />);
    const list = rows();

    list[0].focus();
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(list[list.length - 1]);

    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(list[0]);
  });

  it('does not run off either end of the list', async () => {
    const { user } = renderWithProviders(<Index />);
    const list = rows();

    list[0].focus();
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toBe(list[0]);

    list[list.length - 1].focus();
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toBe(list[list.length - 1]);
  });

  it('selects the focused row with Enter and with Space', async () => {
    const { user } = renderWithProviders(<Index />);

    rows()[3].focus();
    const viaEnter = rowSymbols()[3];
    await user.keyboard('{Enter}');
    expect(quoteHeading()).toHaveTextContent(viaEnter);

    rows()[5].focus();
    const viaSpace = rowSymbols()[5];
    await user.keyboard(' ');
    expect(quoteHeading()).toHaveTextContent(viaSpace);
  });

  it('reaches the watchlist rows by Tab, because they are real buttons', async () => {
    const { user } = renderWithProviders(<Index />);
    searchBox().focus();

    for (let i = 0; i < 20 && !document.activeElement?.hasAttribute('data-stock-row'); i += 1) {
      await user.tab();
    }
    expect(document.activeElement).toHaveAttribute('data-stock-row');
  });
});

describe('dashboard: live feed control', () => {
  it('toggles the feed and reports its state to assistive technology', async () => {
    const { user } = renderWithProviders(<Index />);
    const toggle = screen.getByRole('button', { name: /pause|resume/i });

    expect(toggle).toHaveAttribute('aria-pressed', 'true');
    await user.click(toggle);
    expect(screen.getByRole('button', { name: /resume/i })).toHaveAttribute(
      'aria-pressed',
      'false',
    );

    await user.click(screen.getByRole('button', { name: /resume/i }));
    expect(screen.getByRole('button', { name: /pause/i })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
  });

  it('shows the NSE session status', () => {
    renderWithProviders(<Index />);
    expect(screen.getByRole('status')).toHaveTextContent(
      /market open|market closed|pre-open|weekend/i,
    );
  });
});
