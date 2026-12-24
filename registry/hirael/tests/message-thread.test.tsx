import { fireEvent, render, screen } from '@testing-library/react';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';

import * as base from '@/registry/hirael/bases/base/blocks/message-thread/message-thread';
import * as radix from '@/registry/hirael/bases/radix/blocks/message-thread/message-thread';

const registry = { radix, base };

// jsdom lays nothing out, so the thread's size is set by hand and a scroll is a property write plus the event.
const VIEWPORT_HEIGHT = 400;
const CONTENT_HEIGHT = 1000;
const BOTTOM = CONTENT_HEIGHT - VIEWPORT_HEIGHT;

class ResizeObserverStub {
  observe() {}
  unobserve() {}
  disconnect() {}
}

describe.each(Object.entries(registry))('MessageThread (%s)', (_, components) => {
  const { MessageThread, MessageThreadScrollButton, useMessageThread } = components;

  // What a composer does after sending: bring the thread to the newest message.
  const SendButton = () => {
    const { scrollToBottom } = useMessageThread();

    return (
      <button type="button" onClick={scrollToBottom}>
        Send
      </button>
    );
  };

  const setup = () => {
    render(
      <MessageThread>
        <p>Hello</p>
        <SendButton />
        <MessageThreadScrollButton />
      </MessageThread>,
    );
    const viewport = screen.getByRole('log');
    Object.defineProperty(viewport, 'clientHeight', { configurable: true, value: VIEWPORT_HEIGHT });
    Object.defineProperty(viewport, 'scrollHeight', { configurable: true, value: CONTENT_HEIGHT });

    const scrollTo = (top: number) => {
      viewport.scrollTop = top;
      fireEvent.scroll(viewport);
    };

    return { scrollTo };
  };

  const jumpButton = () => screen.queryByRole('button', { name: 'Jump to latest' });

  beforeAll(() => {
    vi.stubGlobal('ResizeObserver', ResizeObserverStub);
    vi.stubGlobal('matchMedia', () => ({ matches: false }));
    // jsdom has no Element.scrollTo. A stub that moves nothing is also what a browser does at the bottom.
    Element.prototype.scrollTo = vi.fn();
  });

  afterAll(() => {
    vi.unstubAllGlobals();
    Reflect.deleteProperty(Element.prototype, 'scrollTo');
  });

  it('should offer a jump to the latest message once the reader scrolls up', () => {
    const { scrollTo } = setup();
    scrollTo(BOTTOM);
    expect(jumpButton()).not.toBeInTheDocument();

    scrollTo(0);
    expect(jumpButton()).toBeInTheDocument();
  });

  it('should still notice a scroll up after scrollToBottom ran at the bottom', () => {
    const { scrollTo } = setup();
    scrollTo(BOTTOM);
    fireEvent.click(screen.getByRole('button', { name: 'Send' }));

    scrollTo(0);
    expect(jumpButton()).toBeInTheDocument();
  });

  it('should keep the jump button steady while a smooth scroll passes through', () => {
    const { scrollTo } = setup();
    scrollTo(0);
    fireEvent.click(screen.getByRole('button', { name: 'Jump to latest' }));

    scrollTo(BOTTOM / 2);
    expect(jumpButton()).toBeInTheDocument();

    scrollTo(BOTTOM);
    expect(jumpButton()).not.toBeInTheDocument();
  });
});
