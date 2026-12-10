import Image from 'next/image';

import { SCENE_IMAGE, Accent, Band, Lead, Reveal, type Lang } from './primitives';

const COPY = {
  en: {
    label: 'Cases',
    note: 'Two views of one of the four hundred homes we have fitted, measured over a full year.',
    title: 'Real homes,',
    accent: 'real meter readings.',
    cases: [
      {
        image: SCENE_IMAGE.morning,
        title: 'A family home in the valley',
        meta: '8.5 kWp, 22 panels, 13 kWh battery',
        alt: 'The valley at dawn, mist over the lake below the ridge',
      },
      {
        image: SCENE_IMAGE.night,
        title: 'The same house after dark',
        meta: 'Grid use overnight, 0 kWh',
        alt: 'The same valley at night under a crescent moon',
      },
    ],
    statement: 'Made at noon. Stored by evening. Used until morning.',
  },
  ar: {
    label: 'مشاريع',
    note: 'منظران لواحد من أربعمئة منزل جهّزناها، مقاس على مدار عام كامل.',
    title: 'منازل حقيقية،',
    accent: 'وقراءات عدّاد حقيقية.',
    cases: [
      {
        image: SCENE_IMAGE.morning,
        title: 'منزل عائلي في الوادي',
        meta: '٨٫٥ كيلوواط ذروة، ٢٢ لوحاً، بطارية ١٣ كيلوواط ساعة',
        alt: 'الوادي عند الفجر والضباب فوق البحيرة تحت الحافة',
      },
      {
        image: SCENE_IMAGE.night,
        title: 'المنزل نفسه بعد الغروب',
        meta: 'استهلاك الشبكة ليلاً، ٠ كيلوواط ساعة',
        alt: 'الوادي نفسه ليلاً تحت هلال',
      },
    ],
    statement: 'تُنتَج ظهراً. تُخزَّن مساءً. تُستهلَك حتى الصباح.',
  },
} satisfies Record<Lang, unknown>;

interface CasesProps {
  lang: Lang;
}

export const Cases = ({ lang }: CasesProps) => {
  const c = COPY[lang];

  return (
    <Band id="cases" index="02" label={c.label} note={c.note} lang={lang}>
      <Reveal>
        <Lead lang={lang}>
          {c.title} <Accent>{c.accent}</Accent>
        </Lead>
      </Reveal>

      <div className="mt-12 flex flex-col gap-10">
        {c.cases.map((item, i) => (
          <Reveal key={item.title} delay={i * 0.05}>
            <figure>
              <div className="relative aspect-[16/10] overflow-hidden rounded-xl border border-border">
                <Image
                  src={item.image}
                  alt={item.alt}
                  fill
                  sizes="(min-width: 1024px) 44rem, 90vw"
                  className="object-cover object-center"
                />
              </div>
              <figcaption className="mt-3 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <span className="text-base font-medium text-foreground">{item.title}</span>
                <span className="text-sm text-muted-foreground">{item.meta}</span>
              </figcaption>
            </figure>
          </Reveal>
        ))}
      </div>

      <Reveal delay={0.1}>
        <p className="mt-14 border-t border-border pt-10 text-2xl leading-snug font-medium text-foreground sm:text-3xl">
          {c.statement}
        </p>
      </Reveal>
    </Band>
  );
};
