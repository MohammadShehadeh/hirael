import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/components/lazy-select';
import * as radix from '@/registry/hirael/bases/radix/components/lazy-select';

const registry = { radix, base };

interface LoaderParams {
  page: number;
}

/** Reports the end of the list as on screen, the way a short list is. */
class VisibleObserver {
  isStopped = false;

  constructor(private readonly callback: (entries: { isIntersecting: boolean }[]) => void) {}

  observe() {
    setTimeout(() => {
      if (!this.isStopped) this.callback([{ isIntersecting: true }]);
    });
  }

  disconnect() {
    this.isStopped = true;
  }
}

beforeEach(() => {
  vi.stubGlobal('IntersectionObserver', VisibleObserver);
  globalThis.ResizeObserver ??= class {
    observe() {}
    unobserve() {}
    disconnect() {}
  };
  Element.prototype.scrollIntoView ??= () => {};
});

afterEach(() => vi.unstubAllGlobals());

const mapOption = (name: string) => ({ value: name, label: name });

describe.each(Object.entries(registry))('LazySelect loading (%s)', (_, items) => {
  interface PeopleProps {
    loader: (params: LoaderParams) => Promise<{ items: string[]; hasMore: boolean }>;
  }

  const People = ({ loader }: PeopleProps) => {
    const list = items.useLazySelectOptions(loader, mapOption, { debounce: 0 });

    return (
      <items.LazySelect
        defaultOpen
        options={list.options}
        loading={list.loading}
        loadingMore={list.loadingMore}
        hasMore={list.hasMore}
        onLoadMore={list.loadMore}
        error={list.error !== null}
        onRetry={list.retry}
      >
        <items.LazySelectTrigger />
        <items.LazySelectContent />
      </items.LazySelect>
    );
  };

  it('should ask for a failed page once, then again on retry', async () => {
    let isOffline = true;
    const loader = vi.fn(async ({ page }: LoaderParams) => {
      if (page === 0) return { items: ['Jane'], hasMore: true };
      if (isOffline) throw new Error('offline');

      return { items: ['John'], hasMore: false };
    });
    render(<People loader={loader} />);

    const retry = await screen.findByRole('button', { name: 'Try again' });
    await new Promise((resolve) => setTimeout(resolve, 200));
    expect(loader).toHaveBeenCalledTimes(2);
    expect(screen.getByRole('option', { name: 'Jane' })).toBeInTheDocument();

    isOffline = false;
    await userEvent.setup().click(retry);
    expect(await screen.findByRole('option', { name: 'John' })).toBeInTheDocument();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });

  it('should say when the first page fails and load it on retry', async () => {
    let isOffline = true;
    const loader = async () => {
      if (isOffline) throw new Error('offline');

      return { items: ['Jane'], hasMore: false };
    };
    render(<People loader={loader} />);

    expect(await screen.findByRole('alert')).toHaveTextContent('Could not load.');
    expect(screen.queryByText('Nothing found.')).not.toBeInTheDocument();

    isOffline = false;
    await userEvent.setup().click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('option', { name: 'Jane' })).toBeInTheDocument();
  });

  it('should keep the value and close when it is picked again', async () => {
    const onValueChange = vi.fn();
    render(
      <items.LazySelect defaultOpen defaultValue="Jane" options={[mapOption('Jane')]} onValueChange={onValueChange}>
        <items.LazySelectTrigger />
        <items.LazySelectContent />
      </items.LazySelect>,
    );
    await userEvent.setup().click(await screen.findByRole('option', { name: 'Jane' }));
    await waitFor(() => expect(screen.queryByRole('option')).not.toBeInTheDocument());
    expect(onValueChange).not.toHaveBeenCalled();
  });
});
