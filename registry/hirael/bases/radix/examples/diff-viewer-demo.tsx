'use client';

import { useT } from '@/lib/demo-locale';
import {
  DiffViewer,
  DiffViewerContent,
  DiffViewerHeader,
  DiffViewerStats,
  DiffViewerTitle,
  DiffViewerViewToggle,
} from '@/registry/hirael/bases/radix/components/diff-viewer';

const BEFORE = `import { Hono } from 'hono';

const app = new Hono();

app.get('/health', (c) => c.text('ok'));

app.get('/invoices/:id', async (c) => {
  const id = c.req.param('id');
  const invoice = await db.invoice.find(id);
  return c.json(invoice);
});

app.post('/invoices', async (c) => {
  const body = await c.req.json();
  const invoice = await db.invoice.create(body);
  return c.json(invoice, 201);
});

app.delete('/invoices/:id', async (c) => {
  await db.invoice.remove(c.req.param('id'));
  return c.body(null, 204);
});

export default app;
`;

const AFTER = `import { Hono } from 'hono';
import { requireAuth } from './auth';

const app = new Hono();

app.get('/health', (c) => c.text('ok'));

app.get('/invoices/:id', requireAuth, async (c) => {
  const id = c.req.param('id');
  const invoice = await db.invoice.find(id);
  if (!invoice) return c.json({ error: 'Invoice not found' }, 404);
  return c.json(invoice);
});

app.post('/invoices', async (c) => {
  const body = await c.req.json();
  const invoice = await db.invoice.create(body);
  return c.json(invoice, 201);
});

app.delete('/invoices/:id', requireAuth, async (c) => {
  await db.invoice.archive(c.req.param('id'));
  return c.body(null, 204);
});

export default app;
`;

const DiffViewerDemo = () => {
  const t = useT();

  return (
    <DiffViewer oldValue={BEFORE} newValue={AFTER} context={2} className="w-full max-w-3xl">
      <DiffViewerHeader>
        <DiffViewerTitle>src/routes/invoices.ts</DiffViewerTitle>
        <DiffViewerStats />
        <DiffViewerViewToggle
          unifiedLabel={t({ en: 'Unified', ar: 'موحّد' })}
          splitLabel={t({ en: 'Split', ar: 'جنبًا إلى جنب' })}
        />
      </DiffViewerHeader>
      <DiffViewerContent
        expandLabel={(count) =>
          t({
            en: `Show ${count} unchanged ${count === 1 ? 'line' : 'lines'}`,
            ar: `إظهار ${count} من الأسطر دون تغيير`,
          })
        }
      />
    </DiffViewer>
  );
};

export default DiffViewerDemo;
