import { type Lang } from './primitives';

const COPY = {
  en: {
    brandName: 'Aurael',
    tagline: 'Rooftop solar and home batteries, installed and looked after by one team.',
    columns: [
      { heading: 'Company', links: ['About', 'Careers', 'Press', 'Contact'] },
      { heading: 'Solar', links: ['How it works', 'Cases', 'Pricing', 'Financing'] },
      { heading: 'Support', links: ['Resources', 'Warranty', 'Monitoring app', 'Report a fault'] },
    ],
    rights: 'All rights reserved.',
    note: 'Licensed electrical contractor',
  },
  ar: {
    brandName: 'أورايل',
    tagline: 'ألواح شمسية على الأسطح وبطاريات منزلية، يركّبها ويرعاها فريق واحد.',
    columns: [
      { heading: 'الشركة', links: ['من نحن', 'الوظائف', 'الصحافة', 'تواصل معنا'] },
      { heading: 'الطاقة الشمسية', links: ['كيف يعمل', 'مشاريع', 'الأسعار', 'التمويل'] },
      { heading: 'الدعم', links: ['مصادر', 'الضمان', 'تطبيق المراقبة', 'الإبلاغ عن عطل'] },
    ],
    rights: 'جميع الحقوق محفوظة.',
    note: 'مقاول كهرباء مرخّص',
  },
} satisfies Record<Lang, unknown>;

interface FooterProps {
  lang: Lang;
}

export const Footer = ({ lang }: FooterProps) => {
  const c = COPY[lang];
  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-border bg-background px-5 transition-colors duration-500 sm:px-8 md:px-12">
      <div className="mx-auto w-full max-w-6xl">
        <div className="grid gap-x-12 gap-y-10 py-16 lg:grid-cols-[14rem_1fr] lg:gap-x-16">
          <div>
            <span data-slot="aurael-display" className="text-base font-medium tracking-tight text-foreground">
              {c.brandName}
            </span>
            <p className="mt-3 max-w-[14rem] text-sm leading-relaxed text-muted-foreground">{c.tagline}</p>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3">
            {c.columns.map((column) => (
              <div key={column.heading}>
                <h3 className="text-xs font-medium tracking-[0.14em] text-muted-foreground uppercase">
                  {column.heading}
                </h3>
                <ul className="mt-4 flex flex-col gap-3">
                  {column.links.map((link) => (
                    <li key={link}>
                      <a href="#" className="text-sm text-foreground/70 transition-colors hover:text-foreground">
                        {link}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="flex flex-col items-start justify-between gap-2 border-t border-border py-7 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>
            © {year} {c.brandName}. {c.rights}
          </p>
          <p>{c.note}</p>
        </div>
      </div>
    </footer>
  );
};
