import type { ReactNode } from 'react';
import Link from 'next/link';

import { EmbedDirection } from '../../../embed-direction';

/**
 * Safe Browsing flagged the login demos (real forms on a public URL) as phishing without the notice, and the checkout
 * block takes card details the same way. It stays visible on a direct visit and hides inside the docs frame.
 */
export interface BlockEmbedShellProps {
  children: ReactNode;
  hasDemoNotice?: boolean;
}

export const BlockEmbedShell = ({ children, hasDemoNotice = false }: BlockEmbedShellProps) => {
  return (
    <div data-embed-shell className="min-h-svh bg-background">
      {hasDemoNotice && (
        <div
          role="note"
          className="fixed inset-x-0 top-0 z-50 border-b border-border bg-card px-4 py-2 text-center text-xs text-muted-foreground [[data-framed]_&]:hidden"
        >
          Demo from the{' '}
          {/* The static export writes the home segment as __next.!KGFwcCk/__PAGE__.txt but the prefetch asks for
              __next.!KGFwcCk.__PAGE__.txt, so a prefetch here 404s on every auth embed. */}
          <Link
            href="/"
            target="_top"
            prefetch={false}
            className="font-medium text-foreground underline-offset-4 hover:underline"
          >
            Hirael
          </Link>{' '}
          component library. This form doesn&apos;t submit; don&apos;t enter real credentials or card details.
        </div>
      )}
      <EmbedDirection>{children}</EmbedDirection>
    </div>
  );
};
