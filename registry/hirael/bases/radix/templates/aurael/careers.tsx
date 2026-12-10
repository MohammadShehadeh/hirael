import { ArrowUpRight } from 'lucide-react';

import { Accent, Band, Lead, Reveal, type Lang } from './primitives';

const COPY = {
  en: {
    label: 'Careers',
    note: 'Crews of three, home by six, trained in-house.',
    title: 'Build the roofs',
    accent: 'the valley runs on.',
    roles: [
      { title: 'Solar installer', meta: 'Field, full-time' },
      { title: 'Electrician', meta: 'Field, full-time' },
      { title: 'Site surveyor', meta: 'Field, part-time' },
      { title: 'Customer support', meta: 'Office, full-time' },
    ],
  },
  ar: {
    label: 'الوظائف',
    note: 'فرق من ثلاثة، في البيت قبل السادسة، وتدريب داخلي.',
    title: 'ابنِ الأسطح',
    accent: 'التي يعمل عليها الوادي.',
    roles: [
      { title: 'فني تركيب ألواح', meta: 'ميداني، دوام كامل' },
      { title: 'كهربائي', meta: 'ميداني، دوام كامل' },
      { title: 'مسّاح مواقع', meta: 'ميداني، دوام جزئي' },
      { title: 'دعم العملاء', meta: 'مكتبي، دوام كامل' },
    ],
  },
} satisfies Record<Lang, unknown>;

interface CareersProps {
  lang: Lang;
}

export const Careers = ({ lang }: CareersProps) => {
  const c = COPY[lang];

  return (
    <Band id="careers" index="04" label={c.label} note={c.note} lang={lang}>
      <Reveal>
        <Lead lang={lang}>
          {c.title} <Accent>{c.accent}</Accent>
        </Lead>
      </Reveal>

      <ul className="mt-12">
        {c.roles.map((role, i) => (
          <Reveal key={role.title} delay={i * 0.04}>
            <li>
              <a href="#" className="group flex items-center justify-between gap-4 border-t border-border py-5">
                <div className="min-w-0">
                  <h3 className="text-base font-medium text-foreground transition-colors sm:text-lg">{role.title}</h3>
                  <p className="mt-1 text-xs text-muted-foreground sm:text-sm">{role.meta}</p>
                </div>
                <ArrowUpRight className="size-4 shrink-0 text-muted-foreground transition-colors group-hover:text-foreground rtl:-scale-x-100" />
              </a>
            </li>
          </Reveal>
        ))}
      </ul>
    </Band>
  );
};
