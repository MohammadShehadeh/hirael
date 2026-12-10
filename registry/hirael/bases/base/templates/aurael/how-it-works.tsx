import { Accent, Band, Lead, Reveal, type Lang } from './primitives';

const COPY = {
  en: {
    label: 'How it works',
    note: 'Four visits from survey to switch-on, usually inside six weeks.',
    title: 'From a roof survey',
    accent: 'to your first sunrise.',
    steps: [
      {
        title: 'Roof survey',
        body: 'We measure the roof, track its shade through the year and read twelve months of your bills.',
      },
      {
        title: 'A system sized to you',
        body: 'Panels and battery are sized to how your household uses power, not to the largest kit we sell.',
      },
      {
        title: 'Installation',
        body: 'Two days on the roof, one for the battery and wiring. Permits and grid paperwork are on us.',
      },
      {
        title: 'Monitoring',
        body: 'The app shows what you made, stored and used each hour. We see faults before you do.',
      },
    ],
  },
  ar: {
    label: 'كيف يعمل',
    note: 'أربع زيارات من المعاينة حتى التشغيل، غالباً خلال ستة أسابيع.',
    title: 'من معاينة السطح',
    accent: 'حتى أول شروق.',
    steps: [
      {
        title: 'معاينة السطح',
        body: 'نقيس السطح ونرصد ظلّه على مدار العام ونقرأ فواتير اثني عشر شهراً.',
      },
      {
        title: 'نظام على مقاسك',
        body: 'نحدد حجم الألواح والبطارية حسب استهلاك منزلك، لا حسب أكبر نظام نبيعه.',
      },
      {
        title: 'التركيب',
        body: 'يومان على السطح ويوم للبطارية والتمديدات. التصاريح وأوراق الشبكة علينا.',
      },
      {
        title: 'المراقبة',
        body: 'يعرض التطبيق ما أنتجته وخزّنته واستهلكته كل ساعة. ونرى الأعطال قبلك.',
      },
    ],
  },
} satisfies Record<Lang, unknown>;

interface HowItWorksProps {
  lang: Lang;
}

export const HowItWorks = ({ lang }: HowItWorksProps) => {
  const c = COPY[lang];

  return (
    <Band id="how-it-works" index="01" label={c.label} note={c.note} lang={lang}>
      <Reveal>
        <Lead lang={lang}>
          {c.title} <Accent>{c.accent}</Accent>
        </Lead>
      </Reveal>

      <ol className="mt-12">
        {c.steps.map((step, i) => (
          <Reveal key={step.title} delay={i * 0.05}>
            <li className="grid grid-cols-[2.5rem_1fr] gap-5 border-t border-border py-7 sm:grid-cols-[4rem_1fr]">
              <span className="text-sm text-muted-foreground tabular-nums">{String(i + 1).padStart(2, '0')}</span>
              <div>
                <h3 className="text-lg font-medium text-foreground">{step.title}</h3>
                <p className="mt-2 max-w-md text-sm leading-relaxed text-muted-foreground">{step.body}</p>
              </div>
            </li>
          </Reveal>
        ))}
      </ol>
    </Band>
  );
};
