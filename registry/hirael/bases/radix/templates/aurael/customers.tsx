import { Accent, Band, Lead, Reveal, type Lang } from './primitives';

const COPY = {
  en: {
    label: 'Customers',
    note: 'What owners say after their first full year.',
    title: 'A year in,',
    accent: 'the bills tell it.',
    quote:
      'Our winter bill went from the biggest of the year to the smallest. Most mornings the battery still has charge left.',
    author: 'Jane Doe',
    location: 'homeowner since 2024',
    proof: [
      { value: '4.9/5', label: 'Average rating' },
      { value: '98%', label: 'Would recommend us' },
      { value: '24/7', label: 'Remote monitoring' },
      { value: '5 yr', label: 'Workmanship warranty' },
    ],
  },
  ar: {
    label: 'العملاء',
    note: 'ما يقوله الملّاك بعد عامهم الأول كاملاً.',
    title: 'بعد عام،',
    accent: 'الفواتير تحكي.',
    quote: 'كانت فاتورة الشتاء الأعلى في السنة وصارت الأقل. وفي معظم الصباحات يبقى في البطارية شحن.',
    author: 'جين دو',
    location: 'مالكة منزل منذ ٢٠٢٤',
    proof: [
      { value: '٤٫٩/٥', label: 'متوسط التقييم' },
      { value: '٩٨٪', label: 'يوصون بنا' },
      { value: '٢٤/٧', label: 'مراقبة عن بُعد' },
      { value: '٥ سنوات', label: 'ضمان التركيب' },
    ],
  },
} satisfies Record<Lang, unknown>;

interface CustomersProps {
  lang: Lang;
}

export const Customers = ({ lang }: CustomersProps) => {
  const c = COPY[lang];

  return (
    <Band id="customers" index="06" label={c.label} note={c.note} lang={lang}>
      <Reveal>
        <Lead lang={lang}>
          {c.title} <Accent>{c.accent}</Accent>
        </Lead>
      </Reveal>

      <Reveal delay={0.06}>
        <figure className="mt-12 border-t border-border pt-10">
          <blockquote>
            <p className="max-w-xl text-2xl leading-snug font-medium text-balance text-foreground sm:text-3xl">
              {c.quote}
            </p>
          </blockquote>
          <figcaption className="mt-6 text-sm text-muted-foreground">
            <span className="text-foreground">{c.author}</span>
            {', '}
            {c.location}
          </figcaption>
        </figure>
      </Reveal>

      <Reveal delay={0.1}>
        <dl className="mt-12 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-4">
          {c.proof.map((item) => (
            <div key={item.label} className="bg-background p-5">
              <dt className="text-xl font-medium tracking-tight text-foreground sm:text-2xl">{item.value}</dt>
              <dd className="mt-1 text-xs text-muted-foreground">{item.label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Band>
  );
};
