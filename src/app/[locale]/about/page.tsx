import type { Metadata } from 'next';
import Image from 'next/image';
import { ArrowRight, CheckCircle } from '@phosphor-icons/react/dist/ssr';
import { hasLocale } from 'next-intl';
import { getTranslations, setRequestLocale } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { AdvisoryProcess } from '@/components/sections/AdvisoryProcess';
import { TestimonialsSection } from '@/components/sections/TestimonialsSection';
import { ConsultationBanner } from '@/components/sections/ConsultationBanner';

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const activeLocale = hasLocale(routing.locales, locale) ? locale : 'en';
  const t = await getTranslations({ locale: activeLocale, namespace: 'metadata' });
  return {
    title: t('aboutTitle'),
    description: t('aboutDescription'),
    alternates: {
      languages: {
        'en-IN': '/en/about',
        'mr-IN': '/mr/about',
      },
    },
  };
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const activeLocale = hasLocale(routing.locales, locale) ? locale : 'en';
  setRequestLocale(activeLocale);

  const t = await getTranslations('aboutPage');
  const nav = await getTranslations('nav');
  const bioParagraphs = t.raw('bioParagraphs') as string[];
  const credentials = t.raw('credentials') as Array<{
    label: string;
    value: string;
  }>;

  return (
    <>
      <section className="border-b border-[var(--color-border)] bg-[var(--color-card)] py-12 sm:py-16">
        <div className="mx-auto grid max-w-[1200px] grid-cols-1 gap-10 px-4 sm:px-6 lg:grid-cols-12">
          {/* 5 Columns: Unified Founder Dossier (3D Pop-Out Portrait + Credentials) */}
          <div className="pt-8 sm:pt-10 lg:col-span-5">
            <Card className="relative rounded-2xl border-[var(--color-border)] bg-[var(--color-card)] shadow-[var(--shadow-lg)]">
              {/* Deep Navy Pedestal Stage with Pop-Out Portrait */}
              <div className="relative rounded-t-2xl bg-gradient-to-br from-[#0B2E8A] via-[#10389F] to-[#0A1628]">
                {/* Clipped studio halo & ascending growth curve watermark */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-t-2xl"
                >
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_52%_44%,rgba(255,255,255,0.24),rgba(242,194,73,0.14)_42%,transparent_72%)]" />
                  <svg
                    viewBox="0 0 420 320"
                    fill="none"
                    className="absolute inset-0 h-full w-full text-white opacity-[0.1]"
                  >
                    <path
                      d="M-10 290 C 85 270, 145 205, 225 155 C 285 118, 345 76, 430 24"
                      stroke="#F2C249"
                      strokeWidth="2.4"
                      strokeDasharray="6 6"
                    />
                    <path
                      d="M-10 310 C 100 292, 165 230, 248 182 C 308 148, 360 108, 430 60"
                      stroke="currentColor"
                      strokeWidth="1.4"
                    />
                    <circle
                      cx="335"
                      cy="66"
                      r="78"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                  </svg>
                </div>

                {/* Pop-Out Transparent Portrait */}
                <div className="relative z-10 flex justify-center px-4">
                  <Image
                    src="/images/sachin-jagtap.webp"
                    alt={t('portraitAlt')}
                    width={573}
                    height={770}
                    priority
                    sizes="(max-width: 1024px) 340px, 400px"
                    className="-mt-10 h-[310px] w-auto object-contain object-bottom drop-shadow-[0_14px_22px_rgba(10,22,40,0.28)] sm:-mt-12 sm:h-[360px]"
                  />
                </div>

                {/* Warm Gold Seam Divider */}
                <div
                  aria-hidden="true"
                  className="relative z-20 h-1 w-full bg-gradient-to-r from-[var(--color-gold-brand)] via-[var(--color-gold-on-brand)] to-[var(--color-primary)]"
                />
              </div>

              {/* Seamlessly Attached Credentials Body */}
              <div className="p-5 sm:p-6">
                <div className="flex items-start justify-between gap-2">
                  <h2 className="text-lg font-bold text-[var(--color-secondary)]">
                    {t('credentialsTitle')}
                  </h2>
                  <CheckCircle
                    size={20}
                    weight="fill"
                    className="shrink-0 text-[var(--color-growth-text)]"
                    aria-hidden="true"
                  />
                </div>
                <p className="mt-1 text-xs text-[var(--color-muted-foreground)]">
                  {t('credentialsSubtitle')}
                </p>

                <dl className="mt-4 divide-y divide-[var(--color-border)] text-sm">
                  {credentials.map((item) => (
                    <div
                      key={item.label}
                      className="flex flex-col justify-between gap-1 py-2.5 sm:flex-row sm:items-center"
                    >
                      <dt className="font-medium text-[var(--color-muted-foreground)]">
                        {item.label}
                      </dt>
                      <dd className="numeric-tabular font-semibold text-[var(--color-secondary)]">
                        {item.value}
                      </dd>
                    </div>
                  ))}
                </dl>

                <div className="mt-4 border-t border-[var(--color-border)] pt-3">
                  <Link
                    href="/disclosures"
                    className="inline-flex min-h-[36px] items-center gap-1.5 text-sm font-semibold text-[var(--color-primary)] underline-offset-4 hover:underline"
                  >
                    <span>{t('viewDisclosuresLink')}</span>
                    <ArrowRight size={15} weight="bold" aria-hidden="true" />
                  </Link>
                </div>
              </div>
            </Card>
          </div>

          {/* 7 Columns: Adviser Narrative */}
          <div className="bilingual-flow lg:col-span-7">
            <Badge variant="primary" className="mb-3">
              {t('eyebrow')}
            </Badge>
            <h1 className="heading-balance max-w-[24ch] text-3xl font-bold text-[var(--color-secondary)] sm:text-4xl">
              {t('heading')}
            </h1>
            <p className="mt-4 max-w-prose text-lg font-medium text-[var(--color-primary)]">
              {t('intro')}
            </p>

            <div className="mt-6 flex max-w-prose flex-col gap-5 text-base text-[var(--color-foreground)]">
              {bioParagraphs.map((paragraph) => (
                <p key={paragraph}>{paragraph}</p>
              ))}
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg">
                <Link href="/consultation">
                  <span>{nav('bookConsultation')}</span>
                  <ArrowRight
                    size={18}
                    weight="bold"
                    className="transition-transform duration-200 group-hover:translate-x-1"
                    aria-hidden="true"
                  />
                </Link>
              </Button>
              <Button asChild variant="secondary" size="lg">
                <Link href="/services">{nav('services')}</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      <AdvisoryProcess />
      <TestimonialsSection showAboutLink={false} />
      <ConsultationBanner />
    </>
  );
}
