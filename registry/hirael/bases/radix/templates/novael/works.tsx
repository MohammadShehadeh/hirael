'use client';

import { ArrowUpRight } from 'lucide-react';

import { cn } from '@/lib/utils';

import { Reveal, SectionHeader, type Lang } from './primitives';

const PROJECT_IDS = ['northwind', 'pipeline', 'cascade', 'bazaar', 'meridian', 'ledger', 'atlas', 'playfield'] as const;

type ProjectId = (typeof PROJECT_IDS)[number];

interface ProjectCopy {
  title: string;
  category: string;
  description: string;
}

const COPY = {
  en: {
    pretitle: 'Selected work',
    title: 'Products we built and still look after.',
    projectLink: 'View project',
    items: {
      northwind: {
        title: 'Northwind Freight',
        category: 'Logistics',
        description:
          'Route planning and live tracking for a regional carrier, replacing three spreadsheets and a radio.',
      },
      pipeline: {
        title: 'Pipeline CI',
        category: 'Developer tools',
        description: 'A build service that cut a monorepo test run from forty minutes to six.',
      },
      cascade: {
        title: 'Cascade Health',
        category: 'Healthcare',
        description: 'Appointment booking and reminders for a network of forty clinics.',
      },
      bazaar: {
        title: 'Bazaar',
        category: 'Marketplace',
        description: 'A storefront and seller dashboard for independent makers, in English and Arabic.',
      },
      meridian: {
        title: 'Meridian Energy',
        category: 'Energy',
        description: 'Meter readings from two hundred thousand homes, turned into a daily usage view.',
      },
      ledger: {
        title: 'Ledger',
        category: 'Finance',
        description: 'Reconciliation for a payments team that now closes the month in a day instead of a week.',
      },
      atlas: {
        title: 'Atlas Field',
        category: 'Field service',
        description: 'An offline-first app for technicians who work where there is no signal.',
      },
      playfield: {
        title: 'Playfield',
        category: 'Sports',
        description: 'Live scores and league tables for an amateur football federation.',
      },
    },
  },
  ar: {
    pretitle: 'أعمال مختارة',
    title: 'منتجات بنيناها وما زلنا نرعاها.',
    projectLink: 'عرض المشروع',
    items: {
      northwind: {
        title: 'نورثويند للشحن',
        category: 'الخدمات اللوجستية',
        description: 'تخطيط المسارات والتتبع المباشر لناقل إقليمي، بدلاً من ثلاثة جداول بيانات وجهاز لاسلكي.',
      },
      pipeline: {
        title: 'بايبلاين CI',
        category: 'أدوات المطورين',
        description: 'خدمة بناء خفّضت زمن اختبارات مستودع موحّد من أربعين دقيقة إلى ست دقائق.',
      },
      cascade: {
        title: 'كاسكيد الصحية',
        category: 'الرعاية الصحية',
        description: 'حجز المواعيد والتذكير بها لشبكة من أربعين عيادة.',
      },
      bazaar: {
        title: 'بازار',
        category: 'سوق إلكتروني',
        description: 'واجهة متجر ولوحة بائعين للحرفيين المستقلين، بالعربية والإنجليزية.',
      },
      meridian: {
        title: 'ميريديان للطاقة',
        category: 'الطاقة',
        description: 'قراءات عدادات مئتي ألف منزل، في عرض يومي للاستهلاك.',
      },
      ledger: {
        title: 'ليدجر',
        category: 'المالية',
        description: 'مطابقة الحسابات لفريق مدفوعات صار يغلق الشهر في يوم بدلاً من أسبوع.',
      },
      atlas: {
        title: 'أطلس الميداني',
        category: 'الخدمات الميدانية',
        description: 'تطبيق يعمل دون اتصال للفنيين الذين يعملون حيث لا تغطية.',
      },
      playfield: {
        title: 'بلاي فيلد',
        category: 'الرياضة',
        description: 'نتائج مباشرة وجداول ترتيب لاتحاد كرة قدم للهواة.',
      },
    },
  },
} satisfies Record<Lang, { items: Record<ProjectId, ProjectCopy> } & Record<string, unknown>>;

interface ProjectPlaceholderProps {
  index: number;
}

const ProjectPlaceholder = ({ index }: ProjectPlaceholderProps) => {
  return (
    <div
      aria-hidden
      data-slot="project-placeholder"
      className="absolute inset-0 bg-secondary"
      style={{
        backgroundImage: [
          `radial-gradient(120% 90% at ${index % 2 === 0 ? '15%' : '85%'} 0%, color-mix(in oklch, var(--primary) 26%, transparent), transparent 62%)`,
          'linear-gradient(160deg, color-mix(in oklch, var(--foreground) 7%, transparent), transparent 55%)',
        ].join(', '),
      }}
    >
      <span className="absolute end-5 bottom-4 text-6xl font-medium text-foreground/10 tabular-nums sm:text-7xl">
        {String(index + 1).padStart(2, '0')}
      </span>
    </div>
  );
};

interface WorksProps {
  lang: Lang;
}

export const Works = ({ lang }: WorksProps) => {
  const c = COPY[lang];

  return (
    <section id="works" className="py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6">
        <SectionHeader lang={lang} pretitle={c.pretitle} title={c.title} />

        <div className="mt-14 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {PROJECT_IDS.map((id, index) => {
            const copy = c.items[id];

            return (
              <Reveal key={id} delay={(index % 2) * 120}>
                <a
                  href="#"
                  aria-label={`${copy.title}, ${copy.category}`}
                  className="group relative block overflow-hidden rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <div className="relative aspect-[16/10] w-full overflow-hidden bg-card">
                    <ProjectPlaceholder index={index} />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-linear-to-t from-black/90 via-black/30 to-transparent"
                    />
                    <div
                      aria-hidden
                      className="absolute inset-0 bg-black/55 opacity-0 transition-opacity duration-500 group-hover:opacity-100 group-focus-visible:opacity-100"
                    />
                  </div>

                  <div className="absolute inset-x-0 bottom-0 p-6 sm:p-7">
                    <p
                      className={cn(
                        'text-xs font-medium text-primary',
                        lang === 'en' ? 'tracking-[0.2em] uppercase' : 'text-sm tracking-normal',
                      )}
                    >
                      {copy.category}
                    </p>
                    <h3 data-slot="novael-display" className="mt-1 text-xl font-medium text-white sm:text-2xl">
                      {copy.title}
                    </h3>

                    <div className="grid grid-rows-[0fr] transition-[grid-template-rows] duration-500 ease-out group-hover:grid-rows-[1fr] group-focus-visible:grid-rows-[1fr]">
                      <div className="overflow-hidden">
                        <p className="pt-3 text-sm leading-relaxed font-light text-white/70">{copy.description}</p>
                      </div>
                    </div>

                    <span className="mt-4 inline-flex translate-y-1 items-center gap-2 text-xs font-medium tracking-wide text-white opacity-0 transition-all duration-500 ease-out group-hover:translate-y-0 group-hover:opacity-100 group-focus-visible:translate-y-0 group-focus-visible:opacity-100 rtl:tracking-normal">
                      {c.projectLink}
                      <ArrowUpRight className="size-3.5 rtl:-scale-x-100" />
                    </span>
                  </div>
                </a>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
