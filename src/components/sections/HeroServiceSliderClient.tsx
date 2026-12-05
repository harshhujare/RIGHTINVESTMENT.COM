'use client';

import * as React from 'react';
import Image from 'next/image';
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  CheckCircle,
  Pause,
  Play,
} from '@phosphor-icons/react';
import { Link } from '@/i18n/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/Button';

export interface HeroSlideItem {
  slug: string;
  anchor: string;
  shortTitle: string;
  title: string;
  summary: string;
  points: string[];
  image: string;
  imageAlt: string;
  categoryLabel: string;
}

export interface HeroServiceSliderLabels {
  eyebrow: string;
  prevLabel: string;
  nextLabel: string;
  exploreCta: string;
  bookCta: string;
  allServicesHint: string;
}

const AUTOPLAY_MS = 6000;

export function HeroServiceSliderClient({
  slides,
  labels,
}: {
  slides: HeroSlideItem[];
  labels: HeroServiceSliderLabels;
}) {
  const [activeIndex, setActiveIndex] = React.useState(0);
  const [isPaused, setIsPaused] = React.useState(false);
  const [manualPause, setManualPause] = React.useState(false);
  const [reducedMotion, setReducedMotion] = React.useState(false);
  const touchStartX = React.useRef<number | null>(null);

  const count = slides.length;
  const activeSlide = slides[activeIndex] ?? slides[0];

  React.useEffect(() => {
    if (typeof window === 'undefined') return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  React.useEffect(() => {
    if (reducedMotion || isPaused || manualPause || count <= 1) return;
    const timer = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % count);
    }, AUTOPLAY_MS);
    return () => window.clearInterval(timer);
  }, [count, isPaused, manualPause, reducedMotion]);

  const goPrev = React.useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + count) % count);
  }, [count]);

  const goNext = React.useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % count);
  }, [count]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      goPrev();
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      goNext();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLElement>) => {
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLElement>) => {
    if (touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) > 48) {
      if (delta > 0) goPrev();
      else goNext();
    }
  };

  if (!activeSlide) return null;

  return (
    <section
      aria-roledescription="carousel"
      aria-label={labels.eyebrow}
      tabIndex={0}
      onKeyDown={handleKeyDown}
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      onFocus={() => setIsPaused(true)}
      onBlur={() => setIsPaused(false)}
      onTouchStart={handleTouchStart}
      onTouchEnd={handleTouchEnd}
      className="relative overflow-hidden bg-[#061124] text-white focus:outline-none"
    >
      {/* Background photographic slides with crossfade */}
      <div className="absolute inset-0">
        {slides.map((slide, idx) => {
          const isCurrent = idx === activeIndex;
          return (
            <div
              key={slide.slug}
              aria-hidden={!isCurrent}
              className={cn(
                'absolute inset-0 transition-opacity duration-700 ease-out',
                isCurrent ? 'z-10 opacity-100' : 'z-0 opacity-0',
              )}
            >
              <Image
                src={slide.image}
                alt={slide.imageAlt}
                fill
                priority={idx === 0}
                sizes="100vw"
                className={cn(
                  'object-cover object-center transition-transform duration-[6000ms] ease-out',
                  isCurrent && !reducedMotion ? 'scale-[1.04]' : 'scale-100',
                )}
              />
            </div>
          );
        })}

        {/* Directional readability scrim preserving bright editorial visual on the right */}
        <div
          aria-hidden="true"
          className="absolute inset-0 z-20"
          style={{
            background:
              'linear-gradient(102deg, rgba(6, 17, 36, 0.92) 0%, rgba(11, 46, 138, 0.72) 45%, rgba(6, 17, 36, 0.28) 100%)',
          }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-x-0 bottom-0 z-20 h-44 bg-gradient-to-t from-[#061124] via-[#061124]/70 to-transparent"
        />
      </div>

      {/* Foreground hero content */}
      <div className="relative z-30 mx-auto flex min-h-[500px] max-w-[1240px] flex-col justify-between px-4 pt-8 pb-6 sm:min-h-[550px] sm:px-6 sm:pt-12 sm:pb-8 lg:min-h-[600px]">
        {/* Top bar: brand suite eyebrow + counter + arrows */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="inline-flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center rounded-full border border-white/20 bg-white/10 px-3.5 py-1 text-xs font-semibold text-[var(--color-gold-on-brand)] backdrop-blur-md">
              {labels.eyebrow}
            </span>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-[#0A1628]/60 px-3 py-1 text-xs font-medium text-white/90 backdrop-blur-md">
              {activeSlide.categoryLabel}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="numeric-tabular mr-1 text-xs font-semibold text-white/80">
              {String(activeIndex + 1).padStart(2, '0')} /{' '}
              {String(count).padStart(2, '0')}
            </span>
            <button
              type="button"
              onClick={() => setManualPause((p) => !p)}
              aria-label={manualPause ? 'Resume autoplay' : 'Pause autoplay'}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/20"
            >
              {manualPause ? (
                <Play size={15} weight="fill" aria-hidden="true" />
              ) : (
                <Pause size={15} weight="fill" aria-hidden="true" />
              )}
            </button>
            <button
              type="button"
              onClick={goPrev}
              aria-label={labels.prevLabel}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25"
            >
              <CaretLeft size={18} weight="bold" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={goNext}
              aria-label={labels.nextLabel}
              className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-full border border-white/20 bg-white/10 text-white backdrop-blur-md transition-colors hover:bg-white/25"
            >
              <CaretRight size={18} weight="bold" aria-hidden="true" />
            </button>
          </div>
        </div>

        {/* Main Active Slide Copy */}
        <div
          key={activeSlide.slug}
          className="bilingual-flow animate-subtle-enter my-auto max-w-[640px] py-8 sm:py-10"
        >
          <h1 className="heading-balance text-3xl font-bold text-white drop-shadow-xs sm:text-4xl lg:text-[48px]">
            {activeSlide.title}
          </h1>

          <p className="mt-4 max-w-[54ch] text-base text-white/90 sm:text-lg">
            {activeSlide.summary}
          </p>

          {/* Compact highlight chips */}
          <ul className="mt-5 flex flex-wrap gap-2.5">
            {activeSlide.points.slice(0, 2).map((point) => (
              <li
                key={point}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-[#0A1628]/55 px-3.5 py-1.5 text-xs font-medium text-white/95 backdrop-blur-md sm:text-sm"
              >
                <CheckCircle
                  size={16}
                  weight="fill"
                  className="shrink-0 text-[#5CE04B]"
                  aria-hidden="true"
                />
                <span>{point}</span>
              </li>
            ))}
          </ul>

          {/* Primary & Secondary CTAs */}
          <div className="mt-7 flex flex-wrap items-center gap-3">
            <Button asChild variant="gold" size="lg">
              <Link href={`/consultation?topic=${activeSlide.slug}`}>
                <span>{labels.bookCta}</span>
                <ArrowRight
                  size={18}
                  weight="bold"
                  className="transition-transform duration-200 group-hover:translate-x-1"
                  aria-hidden="true"
                />
              </Link>
            </Button>
            <Button asChild variant="outlineLight" size="lg">
              <Link href={`/services#${activeSlide.anchor}`}>
                {labels.exploreCta}
              </Link>
            </Button>
          </div>
        </div>

        {/* Bottom 8-Service Visual Dock */}
        <div className="pt-2">
          <div
            role="tablist"
            aria-label={labels.allServicesHint}
            className="flex gap-2 overflow-x-auto pb-1 lg:grid lg:grid-cols-8 lg:overflow-visible"
          >
            {slides.map((slide, idx) => {
              const isCurrent = idx === activeIndex;
              return (
                <button
                  key={slide.slug}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  onClick={() => setActiveIndex(idx)}
                  className={cn(
                    'group relative flex min-w-[136px] shrink-0 cursor-pointer flex-col justify-between overflow-hidden rounded-xl border p-2.5 text-left transition-all duration-200 lg:min-w-0',
                    isCurrent
                      ? 'border-[var(--color-gold-on-brand)] bg-white/18 text-white shadow-md backdrop-blur-md'
                      : 'border-white/12 bg-[#0A1628]/55 text-white/75 backdrop-blur-md hover:border-white/30 hover:bg-white/12 hover:text-white',
                  )}
                >
                  <div className="flex items-center gap-2">
                    <span className="relative h-7 w-10 shrink-0 overflow-hidden rounded-md border border-white/15">
                      <Image
                        src={slide.image}
                        alt=""
                        fill
                        sizes="48px"
                        className="object-cover"
                      />
                    </span>
                    <span
                      className={cn(
                        'numeric-tabular text-[11px] font-bold',
                        isCurrent
                          ? 'text-[var(--color-gold-on-brand)]'
                          : 'text-white/55',
                      )}
                    >
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                  </div>
                  <span className="mt-2 line-clamp-2 text-xs font-semibold">
                    {slide.shortTitle}
                  </span>
                  {/* Active bottom highlight bar */}
                  <span
                    aria-hidden="true"
                    className={cn(
                      'absolute inset-x-0 bottom-0 h-[3px] transition-opacity duration-200',
                      isCurrent
                        ? 'bg-[var(--color-gold-on-brand)] opacity-100'
                        : 'bg-transparent opacity-0',
                    )}
                  />
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
