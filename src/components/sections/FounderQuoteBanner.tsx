import Image from 'next/image';
import { getLocale, getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { ScrollReveal } from '@/components/motion/ScrollReveal';

export async function FounderQuoteBanner() {
  const locale = (await getLocale()) as AppLocale;
  const t = await getTranslations('home.founderQuote');
  const isEnglish = locale === 'en';

  return (
    <section
      aria-label={t('eyebrow')}
      className="border-b border-[var(--color-border)] bg-[var(--color-background)] pt-14 pb-12 sm:pt-18 sm:pb-16 lg:pt-28 lg:pb-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <ScrollReveal yOffset={16}>
          <div className="relative rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] shadow-[var(--shadow-xl)]">
            {/* Clipped decorative backdrop so cutout can break out above card */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl"
            >
              {/* Soft royal-navy & warm-gold studio aura behind Sachin */}
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_84%_62%,rgba(11,46,138,0.09),rgba(232,168,23,0.06)_42%,transparent_72%)]" />
              {/* Subtle top-left brand gold bar */}
              <div className="absolute top-0 left-0 h-1 w-24 bg-gradient-to-r from-[var(--color-gold-brand)] to-[var(--color-primary)]" />
              {/* Faint ascending wealth curve */}
              <svg
                viewBox="0 0 420 240"
                fill="none"
                className="absolute right-0 bottom-0 h-full w-[380px] text-[var(--color-primary)] opacity-[0.05]"
              >
                <path
                  d="M20 220 C 120 210, 180 155, 255 110 C 310 78, 360 45, 415 18"
                  stroke="currentColor"
                  strokeWidth="2.5"
                  strokeDasharray="6 6"
                />
                <circle
                  cx="330"
                  cy="170"
                  r="120"
                  fill="currentColor"
                  fillOpacity="0.45"
                />
              </svg>
            </div>

            {/* Quote & Signature Column */}
            <div className="bilingual-flow relative z-10 px-6 pt-9 pb-4 sm:px-10 sm:pt-11 sm:pb-6 lg:w-[66%] lg:py-12 lg:pl-12 lg:pr-6">
              {/* Oversized watermark quotation mark */}
              <svg
                aria-hidden="true"
                viewBox="0 0 64 48"
                fill="currentColor"
                className="pointer-events-none absolute top-5 left-5 h-14 w-16 text-[var(--color-primary)]/[0.08] sm:top-7 sm:left-8 sm:h-16 sm:w-20"
              >
                <path d="M26.4 0C12.8 3.2 4 13.6 4 28.8V48h21.6V26.4H14.8c.4-8.4 5.2-14.4 14-17.2L26.4 0zm35.2 0C48 3.2 39.2 13.6 39.2 28.8V48h21.6V26.4H50c.4-8.4 5.2-14.4 14-17.2L61.6 0z" />
              </svg>

              <p className="relative text-xs font-semibold uppercase tracking-wider text-[var(--color-gold-text)]">
                {t('eyebrow')}
              </p>

              <blockquote
                className={`relative mt-3 text-xl font-medium text-[var(--color-primary)] sm:text-2xl lg:text-[25px] ${
                  isEnglish
                    ? 'font-serif italic leading-relaxed'
                    : 'leading-[1.68]'
                }`}
              >
                &ldquo;{t('quote')}&rdquo;
              </blockquote>

              <div className="relative mt-6 flex flex-wrap items-center gap-3 sm:mt-7">
                <span
                  aria-hidden="true"
                  className="h-[1.5px] w-9 bg-[var(--color-gold-brand)]"
                />
                <span className="text-sm font-bold text-[var(--color-secondary)] sm:text-base">
                  {t('name')}
                </span>
                <span
                  aria-hidden="true"
                  className="h-[1.5px] w-9 bg-[var(--color-border)]"
                />
                <span className="w-full text-xs font-medium text-[var(--color-muted-foreground)] sm:w-auto sm:text-sm">
                  {t('role')}
                </span>
              </div>
            </div>

            {/* 3D Break-Out Transparent Portrait */}
            <div className="relative z-20 mx-auto mt-2 flex justify-center px-6 lg:pointer-events-none lg:absolute lg:right-6 lg:bottom-0 lg:mt-0 lg:h-[calc(100%+76px)] lg:items-end lg:px-0 xl:right-10">
              <Image
                src="/images/sachin-jagtap.webp"
                alt={t('portraitAlt')}
                width={573}
                height={770}
                sizes="(max-width: 1024px) 280px, 340px"
                className="h-[270px] w-auto object-contain object-bottom drop-shadow-[0_14px_22px_rgba(10,22,40,0.16)] sm:h-[310px] lg:h-full"
              />
            </div>
          </div>
        </ScrollReveal>
      </div>
    </section>
  );
}
