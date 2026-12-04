'use client';

import * as React from 'react';
import { RotateCcw } from 'lucide-react';

import { useT } from '@/lib/demo-locale';
import { CodeBlock } from '@/registry/hirael/bases/radix/components/code-block';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

const STREAMED_ANSWER = `import { z } from "zod"

const inviteSchema = z.object({
  email: z.string().email(),
  role: z.enum(["admin", "member"]),
})

export async function inviteMember(input: unknown) {
  const parsed = inviteSchema.safeParse(input)
  if (!parsed.success) {
    return { ok: false, error: "INVALID_INVITE" }
  }

  await sendInvite(parsed.data)
  return { ok: true }
}`;

const CHARACTERS_PER_TICK = 4;
const TICK_MS = 30;

const CodeBlockStreaming = () => {
  const t = useT();
  const [length, setLength] = React.useState(0);
  const isDone = length >= STREAMED_ANSWER.length;

  React.useEffect(() => {
    if (isDone) return;
    const timer = setTimeout(() => setLength((current) => current + CHARACTERS_PER_TICK), TICK_MS);

    return () => clearTimeout(timer);
  }, [length, isDone]);

  return (
    <div className="grid w-full max-w-2xl gap-3">
      <p className="text-xs text-muted-foreground uppercase">
        {t({ en: 'Code that arrives a few characters at a time', ar: 'شيفرة تصل بضعة أحرف في كل مرة' })}
      </p>
      <CodeBlock code={STREAMED_ANSWER.slice(0, length)} filename="actions/invite-member.ts" language="ts" />
      <div>
        <Button variant="outline" size="sm" disabled={!isDone} onClick={() => setLength(0)}>
          <RotateCcw />
          {t({ en: 'Replay', ar: 'إعادة' })}
        </Button>
      </div>
    </div>
  );
};

export default CodeBlockStreaming;
