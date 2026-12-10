'use client';

import { ArrowUp, Mail } from 'lucide-react';

import { cn } from '@/lib/utils';
import { Button } from '@/registry/hirael/bases/radix/ui/button';

import { Reveal, SectionHeader, type Lang } from './primitives';

const FOOTER_HEADING = 'mb-4 text-base font-semibold text-foreground';

const CONTACT = {
  email: 'hello@novael.example',
  linkedin: '#',
} as const;

const COPY = {
  en: {
    pretitle: 'Contact',
    title: 'Tell us what you are building',
    lead: 'Send a short note about the product, the team and the deadline. A partner reads every message and replies within two working days, usually with a few questions and a time to talk.',
    cta: 'Email us',
    findUs: 'Find us',
    address: ['20 Harbor Street', 'Los Angeles, CA 90012', 'United States'],
    followUs: 'Follow us',
    linkedin: 'LinkedIn',
    contactUs: 'Write to us',
    copyright: '© Copyright Novael, LLC',
    backToTop: 'Back to top',
  },
  ar: {
    pretitle: 'تواصل',
    title: 'أخبرنا بما تبنيه',
    lead: 'أرسل نبذة قصيرة عن المنتج والفريق والموعد النهائي. يقرأ أحد الشركاء كل رسالة ويرد خلال يومي عمل، غالباً ببعض الأسئلة وموعد للحديث.',
    cta: 'راسلنا',
    findUs: 'موقعنا',
    address: ['٢٠ شارع هاربر', 'لوس أنجلوس، كاليفورنيا ٩٠٠١٢', 'الولايات المتحدة'],
    followUs: 'تابعنا',
    linkedin: 'لينكدإن',
    contactUs: 'اكتب لنا',
    copyright: '© جميع الحقوق محفوظة نوفايل',
    backToTop: 'العودة للأعلى',
  },
} satisfies Record<Lang, unknown>;

interface ContactProps {
  lang: Lang;
}

export const Contact = ({ lang }: ContactProps) => {
  const c = COPY[lang];
  const year = new Date().getFullYear();

  return (
    <section id="contact" className="bg-card pt-20 pb-10 sm:pt-28">
      <div className="mx-auto max-w-[1440px] px-6">
        <SectionHeader lang={lang} pretitle={c.pretitle} title={c.title} />

        <Reveal className="mx-auto mt-10 max-w-2xl text-center">
          <p className="text-lg leading-relaxed font-light text-muted-foreground">{c.lead}</p>
          <div className="mt-10">
            <Button asChild size="lg" className="h-12">
              <a href={`mailto:${CONTACT.email}`}>
                <Mail className="size-4" />
                <span className={cn(lang === 'en' ? 'text-xs tracking-[0.2em] uppercase' : 'text-sm')}>{c.cta}</span>
              </a>
            </Button>
          </div>
        </Reveal>

        <footer className="mt-24">
          <div className="grid gap-10 border-t border-border/60 pt-12 sm:grid-cols-2 lg:grid-cols-3">
            <div>
              <h3 data-slot="novael-display" className={FOOTER_HEADING}>
                {c.findUs}
              </h3>
              <address className="leading-relaxed font-light text-muted-foreground not-italic">
                {c.address.map((line) => (
                  <span key={line} className="block">
                    {line}
                  </span>
                ))}
              </address>
            </div>

            <div>
              <h3 data-slot="novael-display" className={FOOTER_HEADING}>
                {c.followUs}
              </h3>
              <ul className="flex flex-col gap-1">
                <li>
                  <a href={CONTACT.linkedin} className="text-foreground transition-colors hover:text-primary">
                    {c.linkedin}
                  </a>
                </li>
              </ul>
            </div>

            <div>
              <h3 data-slot="novael-display" className={FOOTER_HEADING}>
                {c.contactUs}
              </h3>
              <ul className="flex flex-col gap-1">
                <li>
                  <a href={`mailto:${CONTACT.email}`} className="text-foreground transition-colors hover:text-primary">
                    {CONTACT.email}
                  </a>
                </li>
              </ul>
            </div>
          </div>

          <div className="mt-12 flex flex-col items-center justify-between gap-6 sm:flex-row">
            <span className="text-sm text-muted-foreground">
              {c.copyright} {year}
            </span>
            <a
              href="#intro"
              className={cn(
                'group inline-flex items-center gap-3 font-light text-foreground',
                lang === 'en' ? 'text-[10px] tracking-[0.3em] uppercase' : 'text-xs tracking-normal',
              )}
            >
              <span className="flex size-9 items-center justify-center rounded-full border-2 border-primary">
                <ArrowUp className="size-4 text-primary transition-transform group-hover:-translate-y-0.5" />
              </span>
              {c.backToTop}
            </a>
          </div>
        </footer>
      </div>
    </section>
  );
};
