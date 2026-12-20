'use client';

import { useT } from '@/lib/demo-locale';
import { CodeBlock } from '@/registry/hirael/bases/base/components/code-block';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/registry/hirael/bases/base/ui/tabs';

const INSTALL_COMMANDS = [
  { manager: 'pnpm', command: 'pnpm dlx shadcn@latest add https://hirael.com/r/base/code-block.json' },
  { manager: 'npm', command: 'npx shadcn@latest add https://hirael.com/r/base/code-block.json' },
  { manager: 'yarn', command: 'yarn dlx shadcn@latest add https://hirael.com/r/base/code-block.json' },
  { manager: 'bun', command: 'bunx --bun shadcn@latest add https://hirael.com/r/base/code-block.json' },
];

const CodeBlockInstallTabs = () => {
  const t = useT();

  return (
    <div className="grid w-full max-w-2xl grid-cols-1 gap-3">
      <p className="text-xs text-muted-foreground uppercase">
        {t({ en: 'One command per package manager', ar: 'أمر لكل مدير حزم' })}
      </p>
      <Tabs defaultValue="pnpm">
        <TabsList>
          {INSTALL_COMMANDS.map(({ manager }) => (
            <TabsTrigger key={manager} value={manager}>
              {manager}
            </TabsTrigger>
          ))}
        </TabsList>
        {INSTALL_COMMANDS.map(({ manager, command }) => (
          <TabsContent key={manager} value={manager}>
            <CodeBlock code={command} language="bash" showLineNumbers={false} />
          </TabsContent>
        ))}
      </Tabs>
    </div>
  );
};

export default CodeBlockInstallTabs;
