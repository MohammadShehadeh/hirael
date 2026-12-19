'use client';

import * as React from 'react';
import { RotateCcw } from 'lucide-react';

import { useT } from '@/lib/demo-locale';
import { Markdown } from '@/registry/hirael/bases/radix/components/markdown';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

const ANSWER_EN = `Two changes make the invoices endpoint safe to expose:

1. **Require a session** on every route that reads or changes an invoice.
2. Return a \`404\` when the invoice doesn't exist, instead of \`null\`.

\`\`\`ts
app.get('/invoices/:id', requireAuth, async (c) => {
  const invoice = await db.invoice.find(c.req.param('id'));
  if (!invoice) return c.json({ error: 'Invoice not found' }, 404);
  return c.json(invoice);
});
\`\`\`

| Route | Before | After |
| --- | --- | --- |
| \`GET /invoices/:id\` | Public | Signed in |
| \`DELETE /invoices/:id\` | Deletes | Archives |

- [x] Add \`requireAuth\`
- [ ] Backfill archived invoices

See the [Hono middleware guide](https://hono.dev/docs/guides/middleware) for more.`;

const ANSWER_AR = `تغييران يجعلان نقطة الفواتير آمنة للنشر:

1. **اشترط جلسة دخول** في كل مسار يقرأ فاتورة أو يغيّرها.
2. أعد \`404\` عندما لا توجد الفاتورة بدلًا من \`null\`.

\`\`\`ts
app.get('/invoices/:id', requireAuth, async (c) => {
  const invoice = await db.invoice.find(c.req.param('id'));
  if (!invoice) return c.json({ error: 'Invoice not found' }, 404);
  return c.json(invoice);
});
\`\`\`

| المسار | قبل | بعد |
| --- | --- | --- |
| \`GET /invoices/:id\` | عام | بعد تسجيل الدخول |
| \`DELETE /invoices/:id\` | حذف | أرشفة |

- [x] إضافة \`requireAuth\`
- [ ] أرشفة الفواتير القديمة`;

const CHUNK = 6;
const TICK_MS = 24;

const MarkdownDemo = () => {
  const t = useT();
  const answer = t({ en: ANSWER_EN, ar: ANSWER_AR });
  const [length, setLength] = React.useState(0);
  const [run, setRun] = React.useState(0);
  const isStreaming = length < answer.length;

  React.useEffect(() => {
    if (!isStreaming) return;
    const timer = window.setTimeout(() => setLength((current) => current + CHUNK), TICK_MS);

    return () => window.clearTimeout(timer);
  }, [isStreaming, length, run]);

  return (
    <div className="flex w-full max-w-2xl flex-col gap-3">
      <div className="rounded-lg border border-border bg-card p-5">
        <Markdown streaming={isStreaming}>{answer.slice(0, length)}</Markdown>
      </div>
      <Button
        type="button"
        variant="outline"
        size="sm"
        className="self-start"
        disabled={isStreaming}
        onClick={() => {
          setLength(0);
          setRun((current) => current + 1);
        }}
      >
        <RotateCcw />
        {t({ en: 'Stream again', ar: 'بث من جديد' })}
      </Button>
    </div>
  );
};

export default MarkdownDemo;
