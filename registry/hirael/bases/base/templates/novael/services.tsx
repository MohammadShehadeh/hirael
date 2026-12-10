'use client';

import {
  CodeXml,
  Infinity as InfinityIcon,
  Network,
  Server,
  Smartphone,
  TestTubeDiagonal,
  type LucideIcon,
} from 'lucide-react';

import { Reveal, SectionHeader, type Lang } from './primitives';

interface Service {
  id: string;
  icon: LucideIcon;
}

const SERVICES = [
  { id: 'frontend', icon: CodeXml },
  { id: 'backend', icon: Server },
  { id: 'mobile', icon: Smartphone },
  { id: 'qa', icon: TestTubeDiagonal },
  { id: 'devops', icon: InfinityIcon },
  { id: 'infra', icon: Network },
] as const satisfies readonly Service[];

type ServiceId = (typeof SERVICES)[number]['id'];

interface ServiceCopy {
  title: string;
  text: string;
}

const COPY = {
  en: {
    pretitle: 'Services',
    title: 'One team from the first screen to the servers behind it',
    items: {
      frontend: {
        title: 'Web apps',
        text: 'Fast, accessible interfaces in React and Next.js, built on your design system or a new one.',
      },
      backend: {
        title: 'Backend and APIs',
        text: 'Services and APIs that stay readable after their first year, with the tests to prove it.',
      },
      mobile: {
        title: 'Mobile',
        text: 'iOS and Android apps from one codebase, with offline support where the signal drops.',
      },
      qa: {
        title: 'Testing and QA',
        text: 'Automated suites that run on every change, and manual passes before anything big ships.',
      },
      devops: {
        title: 'DevOps',
        text: 'Pipelines that build, test and deploy in minutes, with rollbacks that take one click.',
      },
      infra: {
        title: 'Cloud infrastructure',
        text: 'Infrastructure as code on AWS, GCP or Azure, sized to your traffic and your budget.',
      },
    },
  },
  ar: {
    pretitle: 'الخدمات',
    title: 'فريق واحد من الشاشة الأولى حتى الخوادم خلفها',
    items: {
      frontend: {
        title: 'تطبيقات الويب',
        text: 'واجهات سريعة وسهلة الوصول بـ React وNext.js، مبنية على نظام تصميمك أو نظام جديد.',
      },
      backend: {
        title: 'الخوادم والواجهات البرمجية',
        text: 'خدمات وواجهات برمجية تبقى مقروءة بعد عامها الأول، مع اختبارات تثبت ذلك.',
      },
      mobile: {
        title: 'تطبيقات الجوال',
        text: 'تطبيقات iOS وAndroid من قاعدة شيفرة واحدة، تعمل دون اتصال حين تضعف التغطية.',
      },
      qa: {
        title: 'الاختبار وضمان الجودة',
        text: 'اختبارات آلية تعمل مع كل تغيير، ومراجعات يدوية قبل أي إطلاق كبير.',
      },
      devops: {
        title: 'DevOps',
        text: 'مسارات تبني وتختبر وتنشر خلال دقائق، مع تراجع بنقرة واحدة.',
      },
      infra: {
        title: 'البنية السحابية',
        text: 'بنية مكتوبة كشيفرة على AWS أو GCP أو Azure، بحجم يناسب حركتك وميزانيتك.',
      },
    },
  },
} satisfies Record<Lang, { items: Record<ServiceId, ServiceCopy> } & Record<string, unknown>>;

interface ServicesProps {
  lang: Lang;
}

export const Services = ({ lang }: ServicesProps) => {
  const c = COPY[lang];

  return (
    <section id="services" className="bg-(--novael-panel) py-20 sm:py-28">
      <div className="mx-auto max-w-[1440px] px-6">
        <SectionHeader lang={lang} tone="panel" pretitle={c.pretitle} title={c.title} />

        <div className="mt-14 grid gap-x-12 gap-y-10 md:grid-cols-2">
          {SERVICES.map((service, index) => {
            const Icon = service.icon;
            const copy = c.items[service.id];

            return (
              <Reveal key={service.id} delay={(index % 2) * 120} className="flex gap-6">
                <div className="shrink-0 pt-1 text-(--novael-panel-foreground)">
                  <Icon className="size-7" strokeWidth={1.5} />
                </div>
                <div>
                  <h3 data-slot="novael-display" className="text-xl font-semibold text-(--novael-panel-foreground)">
                    {copy.title}
                  </h3>
                  <p className="mt-2 leading-relaxed font-light text-(--novael-panel-foreground)/85">{copy.text}</p>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
};
