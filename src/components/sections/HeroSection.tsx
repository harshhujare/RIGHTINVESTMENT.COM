import Image from 'next/image';
import {
  ArrowRight,
  CheckCircle,
  Phone,
  ShieldCheck,
} from '@phosphor-icons/react/dist/ssr';
import { getLocale, getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import type { AppLocale } from '@/i18n/routing';
import { ADVISER_CONFIG } from '@/lib/compliance';
import { HeroMotion } from '@/components/motion/HeroMotion';
import { TypingText } from '@/components/motion/TypingText';
import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';

export async function HeroSection() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('home.hero');
  const focusItems = t.raw('spotlight.focusItems') as string[];
  const typingPhrases = t.raw('typingPhrases') as string[];
  const highlights = t.raw('highlights') as Array<{
    value: string;
    label: string;
  }>;

  return (
    <section className="border-b border-[var(--color-border)] bg-[var(--color-card)]">
      <HeroMotion className="mx-auto grid max-w-[1200px] grid-cols-1 items-center gap-10 px-4 py-12 sm:px-6 sm:py-14 lg:grid-cols-12 lg:gap-12 lg:py-16">
        <div className="bilingual-flow lg:col-span-7">
          <h2
            data-hero-item
            className="heading-balance max-w-[22ch] text-3xl font-bold text-[var(--color-secondary)] sm:text-4xl lg:text-[42px]"
          >
            {t('headline')}
          </h2>

          <div data-hero-item className="mt-4">
            <TypingText
              prefix={t('typingPrefix')}
              phrases={typingPhrases}
              locale={locale}
            />
          </div>

          <p
            data-hero-item
            className="mt-4 max-w-[60ch] text-base text-[var(--color-muted-foreground)] sm:text-lg"
          >
            {t('subheadline')}
          </p>

          <div data-hero-item className="mt-7 flex flex-wrap items-center gap-3">
            <Button asChild size="lg">
              <Link href="/consultation">
                <span>{t('primaryCta')}</span>
                <ArrowRight
                  size={18}
                  weight="bold"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Button>
            <Button asChild variant="secondary" size="lg">
              <Link href="/services">{t('secondaryCta')}</Link>
            </Button>
          </div>

          <div
            data-hero-item
            className="mt-5 flex flex-wrap items-center gap-x-2 gap-y-1 text-sm text-[var(--color-muted-foreground)]"
          >
            <span>{t('directLine')}</span>
            <a
              href={ADVISER_CONFIG.phoneHref}
              className="numeric-tabular inline-flex min-h-[36px] items-center gap-1.5 font-semibold text-[var(--color-primary)] underline decoration-[var(--color-primary)]/40 underline-offset-4 hover:decoration-[var(--color-primary)]"
            >
              <Phone size={16} weight="regular" aria-hidden="true" />
              <span>{ADVISER_CONFIG.phoneDisplay}</span>
            </a>
          </div>

          {/* Visual Trust Strip */}
          <div
            data-hero-item
            className="mt-8 grid grid-cols-1 gap-3 border-t border-[var(--color-border)] pt-6 sm:grid-cols-3"
          >
            {highlights.map((stat) => (
              <div
                key={stat.label}
                className="rounded-xl border border-[var(--color-border)] bg-[var(--color-background)] px-4 py-3"
              >
                <p className="numeric-tabular text-lg font-bold text-[var(--color-primary)] sm:text-xl">
                  {stat.value}
                </p>
                <p className="mt-0.5 text-xs font-medium text-[var(--color-muted-foreground)]">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>
        </div>

        <div data-hero-item className="lg:col-span-5">
          <Card className="group relative border-[var(--color-border)] bg-[var(--color-background)] p-4 sm:p-5 shadow-[var(--shadow-md)] transition-shadow duration-300 hover:shadow-[var(--shadow-lg)]">
            {/* Layered Studio Pedestal with 3D Pop-Out Portrait */}
            <div className="relative pt-8 sm:pt-10">
              {/* Royal Navy + Soft Rim-Light Pedestal Backdrop */}
              <div className="relative mx-auto w-full max-w-[380px] rounded-2xl border border-[var(--color-primary)]/15 bg-gradient-to-br from-[#0B2E8A] via-[#10389F] to-[#0A1628] shadow-[var(--shadow-md)] lg:max-w-none">
                {/* Clipped decorative halo & wealth arc */}
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
                >
                  {/* Soft bright halo behind suit & shoulders for crisp edge separation */}
                  <div className="absolute inset-0 bg-[radial-gradient(circle_at_55%_42%,rgba(255,255,255,0.24),rgba(242,194,73,0.14)_40%,transparent_72%)]" />
                  <svg
                    viewBox="0 0 360 280"
                    fill="none"
                    className="absolute inset-0 h-full w-full text-white opacity-[0.09]"
                  >
                    <path
                      d="M-10 245 C 75 230, 130 175, 200 135 C 255 104, 305 68, 370 28"
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeDasharray="5 5"
                    />
                    <circle
                      cx="290"
                      cy="58"
                      r="70"
                      stroke="currentColor"
                      strokeWidth="1.2"
                    />
                  </svg>
                  {/* Bottom warm gold trim */}
                  <div className="absolute right-0 bottom-0 left-0 h-1 bg-gradient-to-r from-[var(--color-gold-brand)] via-[var(--color-gold-on-brand)] to-transparent" />
                </div>

                {/* Floating Trust Chip (Top-Left, compact 2-line so it stays clear of portrait) */}
                <div className="absolute top-2.5 left-2.5 z-20 inline-flex max-w-[122px] items-center gap-1.5 rounded-xl border border-white/80 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold leading-tight text-[var(--color-secondary)] shadow-[var(--shadow-md)] backdrop-blur-sm transition-transform duration-300 group-hover:-translate-y-0.5 sm:top-3 sm:left-3">
                  <ShieldCheck
                    size={16}
                    weight="fill"
                    className="shrink-0 text-[var(--color-growth-text)]"
                    aria-hidden="true"
                  />
                  <span>{t('spotlight.chips.credential')}</span>
                </div>

                {/* Pop-Out Transparent Portrait rising above pedestal */}
                <div className="relative z-10 flex justify-center px-4">
                  <Image
                    src="/images/sachin-jagtap.webp"
                    alt={t('spotlight.portraitAlt')}
                    width={573}
                    height={770}
                    priority
                    sizes="(max-width: 1024px) 340px, 380px"
                    className="-mt-10 h-[285px] w-auto translate-x-3 object-contain object-bottom drop-shadow-[0_14px_20px_rgba(10,22,40,0.28)] transition-transform duration-300 group-hover:-translate-y-1 sm:-mt-12 sm:h-[320px] sm:translate-x-4"
                  />
                </div>
              </div>

              {/* Overlapping Floating Name Plate */}
              <div className="bilingual-flow relative z-20 mx-2 -mt-5 rounded-xl border border-[var(--color-border)] bg-[var(--color-card)] px-4 py-3.5 shadow-[var(--shadow-md)] sm:mx-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
                    {t('spotlight.eyebrow')}
                  </p>
                  <span className="inline-flex items-center rounded-full bg-[var(--color-primary-soft)] px-2.5 py-0.5 text-[11px] font-semibold text-[var(--color-primary)]">
                    {t('spotlight.chips.guidance')}
                  </span>
                </div>
                <h3 className="mt-0.5 text-xl font-bold text-[var(--color-secondary)]">
                  {t('spotlight.name')}
                </h3>
                <p className="mt-0.5 text-sm text-[var(--color-muted-foreground)]">
                  {t('spotlight.role')}
                </p>
              </div>
            </div>

            <div className="mt-4 border-t border-[var(--color-border)] pt-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
                {t('spotlight.focusHeading')}
              </p>
              <ul className="mt-2.5 flex flex-col gap-2">
                {focusItems.map((item) => (
                  <li
                    key={item}
                    className="flex items-start gap-2 text-sm text-[var(--color-foreground)]"
                  >
                    <CheckCircle
                      size={18}
                      weight="fill"
                      className="mt-0.5 shrink-0 text-[var(--color-growth-text)]"
                      aria-hidden="true"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Card>
        </div>
      </HeroMotion>
    </section>
  );
}
