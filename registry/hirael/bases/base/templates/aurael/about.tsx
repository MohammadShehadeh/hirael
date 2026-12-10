import { ArrowUpRight } from 'lucide-react';

import { Band, Lead, Reveal, type Lang } from './primitives';

const COPY = {
  en: {
    label: 'About',
    note: 'Founded by two electricians who were tired of selling oversized systems.',
    statement: 'We fit fewer panels than most, and they do more.',
    body: 'Every system starts from your bills, not a catalogue. We size the panels and battery to the way your household actually uses power, install them with our own crews, and stay on the monitoring for as long as you own the house. No subcontractors, no sales commission, and one phone number if anything goes wrong.',
    cta: 'Read our story',
    stats: [
      { value: '400+', label: 'Homes fitted' },
      { value: '3.2 MWp', label: 'Installed capacity' },
      { value: '9', label: 'Install crews' },
      { value: '7 yrs', label: 'Average payback' },
    ],
  },
  ar: {
    label: 'من نحن',
    note: 'أسسها كهربائيان سئما بيع أنظمة أكبر من الحاجة.',
    statement: 'نركّب ألواحاً أقل من غيرنا، وتنتج أكثر.',
    body: 'كل نظام يبدأ من فواتيرك لا من كتالوج. نحدد حجم الألواح والبطارية حسب استهلاك منزلك الفعلي، ونركّبها بفرقنا، ونبقى على المراقبة ما دمت تملك المنزل. بلا مقاولين من الباطن ولا عمولات مبيعات، ورقم هاتف واحد إن حدث أي خلل.',
    cta: 'اقرأ قصتنا',
    stats: [
      { value: '+٤٠٠', label: 'منزل مجهّز' },
      { value: '٣٫٢ ميغاواط', label: 'قدرة مركّبة' },
      { value: '٩', label: 'فرق تركيب' },
      { value: '٧ سنوات', label: 'متوسط الاسترداد' },
    ],
  },
} satisfies Record<Lang, unknown>;

interface AboutProps {
  lang: Lang;
}

export const About = ({ lang }: AboutProps) => {
  const c = COPY[lang];

  return (
    <Band id="about" index="03" label={c.label} note={c.note} lang={lang}>
      <Reveal>
        <Lead lang={lang}>{c.statement}</Lead>
      </Reveal>
      <Reveal delay={0.06}>
        <p className="mt-6 max-w-xl text-base leading-relaxed text-muted-foreground">{c.body}</p>
      </Reveal>
      <Reveal delay={0.1}>
        <a href="#" className="group mt-6 inline-flex items-center gap-2 text-sm font-medium text-foreground">
          {c.cta}
          <ArrowUpRight className="size-4 text-muted-foreground transition-colors group-hover:text-foreground rtl:-scale-x-100" />
        </a>
      </Reveal>

      <Reveal delay={0.12}>
        <dl className="mt-14 grid grid-cols-2 gap-px overflow-hidden border border-border bg-border sm:grid-cols-4">
          {c.stats.map((stat) => (
            <div key={stat.label} className="bg-background p-5">
              <dt className="text-2xl font-medium tracking-tight text-foreground sm:text-3xl">{stat.value}</dt>
              <dd className="mt-1 text-xs text-muted-foreground">{stat.label}</dd>
            </div>
          ))}
        </dl>
      </Reveal>
    </Band>
  );
};
