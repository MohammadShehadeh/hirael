import { ArrowUpRight } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Accent, Band, Lead, Reveal, type Lang } from './primitives';

const COPY = {
  en: {
    label: 'Resources',
    note: 'Plain answers to the questions we hear on every survey.',
    title: 'Read this before',
    accent: 'you ask for a quote.',
    items: [
      { tag: 'Guide', title: 'How big should your battery be?', meta: '6 min' },
      { tag: 'Guide', title: 'What your panels do in winter', meta: '4 min' },
      { tag: 'Costs', title: 'Reading a solar quote line by line', meta: '3 min' },
    ],
  },
  ar: {
    label: 'مصادر',
    note: 'إجابات واضحة عن الأسئلة التي نسمعها في كل معاينة.',
    title: 'اقرأ هذا قبل',
    accent: 'أن تطلب عرض سعر.',
    items: [
      { tag: 'دليل', title: 'ما الحجم المناسب لبطاريتك؟', meta: '٦ دقائق' },
      { tag: 'دليل', title: 'ماذا تفعل ألواحك في الشتاء', meta: '٤ دقائق' },
      { tag: 'تكاليف', title: 'قراءة عرض السعر بنداً بنداً', meta: '٣ دقائق' },
    ],
  },
} satisfies Record<Lang, unknown>;

interface ResourcesProps {
  lang: Lang;
}

export const Resources = ({ lang }: ResourcesProps) => {
  const c = COPY[lang];

  return (
    <Band id="resources" index="05" label={c.label} note={c.note} lang={lang}>
      <Reveal>
        <Lead lang={lang}>
          {c.title} <Accent>{c.accent}</Accent>
        </Lead>
      </Reveal>

      <ul className="mt-12">
        {c.items.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.04}>
            <li>
              <a
                href="#"
                className="group grid grid-cols-[3.5rem_1fr_auto] items-baseline gap-4 border-t border-border py-5"
              >
                <span className={cn('text-xs text-muted-foreground', lang === 'en' && 'tracking-wider uppercase')}>
                  {item.tag}
                </span>
                <span className="text-base font-medium text-foreground sm:text-lg">{item.title}</span>
                <span className="flex items-center gap-2 text-xs text-muted-foreground">
                  {item.meta}
                  <ArrowUpRight className="size-4 transition-colors group-hover:text-foreground rtl:-scale-x-100" />
                </span>
              </a>
            </li>
          </Reveal>
        ))}
      </ul>
    </Band>
  );
};
