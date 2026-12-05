'use client';

import * as React from 'react';
import Image from 'next/image';
import type { IconProps } from '@phosphor-icons/react';
import {
  ArrowRight,
  Briefcase,
  Buildings,
  Calculator,
  ChartLineUp,
  Check,
  Compass,
  RocketLaunch,
  ShieldCheck,
  TrendUp,
} from '@phosphor-icons/react';
import { Link } from '@/i18n/navigation';
import type { ServiceCategory, ServiceSlug } from '@/lib/services-meta';
import { cn } from '@/lib/utils';
import { Card } from '@/components/ui/Card';

export interface ServiceCardItem {
  slug: string;
  anchor: string;
  title: string;
  summary: string;
  points: string[];
  image: string;
  imageAlt: string;
  category: ServiceCategory;
  categoryLabel: string;
}

export interface ServicesGridLabels {
  filterAll: string;
  filterCore: string;
  filterWealth: string;
  bookThisService: string;
  learnMore: string;
}

const ICON_MAP: Record<
  ServiceSlug,
  {
    Icon: React.ComponentType<IconProps>;
    badgeBg: string;
    iconBg: string;
    iconFg: string;
  }
> = {
  'mutual-funds': {
    Icon: TrendUp,
    badgeBg: 'bg-[var(--color-growth-soft)] text-[var(--color-growth-pill-text)]',
    iconBg: 'bg-[var(--color-growth-soft)]',
    iconFg: 'text-[var(--color-growth-text)]',
  },
  'financial-planning': {
    Icon: Compass,
    badgeBg: 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
    iconBg: 'bg-[var(--color-primary-soft)]',
    iconFg: 'text-[var(--color-primary)]',
  },
  insurance: {
    Icon: ShieldCheck,
    badgeBg: 'bg-[var(--color-growth-soft)] text-[var(--color-growth-pill-text)]',
    iconBg: 'bg-[var(--color-growth-soft)]',
    iconFg: 'text-[var(--color-growth-text)]',
  },
  'tax-portfolio': {
    Icon: Calculator,
    badgeBg: 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
    iconBg: 'bg-[var(--color-primary-soft)]',
    iconFg: 'text-[var(--color-primary)]',
  },
  pms: {
    Icon: Briefcase,
    badgeBg: 'bg-[var(--color-gold-soft)] text-[var(--color-gold-pill-text)]',
    iconBg: 'bg-[var(--color-gold-soft)]',
    iconFg: 'text-[var(--color-gold-text)]',
  },
  aif: {
    Icon: Buildings,
    badgeBg: 'bg-[var(--color-gold-soft)] text-[var(--color-gold-pill-text)]',
    iconBg: 'bg-[var(--color-gold-soft)]',
    iconFg: 'text-[var(--color-gold-text)]',
  },
  'listed-equity': {
    Icon: ChartLineUp,
    badgeBg: 'bg-[var(--color-primary-soft)] text-[var(--color-primary)]',
    iconBg: 'bg-[var(--color-primary-soft)]',
    iconFg: 'text-[var(--color-primary)]',
  },
  'unlisted-equity': {
    Icon: RocketLaunch,
    badgeBg: 'bg-[var(--color-gold-soft)] text-[var(--color-gold-pill-text)]',
    iconBg: 'bg-[var(--color-gold-soft)]',
    iconFg: 'text-[var(--color-gold-text)]',
  },
};

export function ServicesOverviewGrid({
  cards,
  labels,
}: {
  cards: ServiceCardItem[];
  labels: ServicesGridLabels;
}) {
  const [filter, setFilter] = React.useState<'all' | ServiceCategory>('all');

  const visibleCards = React.useMemo(() => {
    if (filter === 'all') return cards;
    return cards.filter((card) => card.category === filter);
  }, [cards, filter]);

  const filterTabs: Array<{ id: 'all' | ServiceCategory; label: string }> = [
    { id: 'all', label: labels.filterAll },
    { id: 'core', label: labels.filterCore },
    { id: 'wealth', label: labels.filterWealth },
  ];

  return (
    <div>
      {/* Interactive category filter bar */}
      <div
        role="tablist"
        aria-label="Filter advisory services"
        className="mt-7 flex flex-wrap gap-2"
      >
        {filterTabs.map((tab) => {
          const active = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setFilter(tab.id)}
              className={cn(
                'inline-flex min-h-[42px] cursor-pointer items-center rounded-full border px-4 py-1.5 text-sm font-semibold transition-all duration-150',
                active
                  ? 'border-[var(--color-primary)] bg-[var(--color-primary)] text-white shadow-xs'
                  : 'border-[var(--color-border)] bg-[var(--color-card)] text-[var(--color-foreground)] hover:border-[var(--color-primary)]/40 hover:text-[var(--color-primary)]',
              )}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Visual 4-column card gallery */}
      <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
        {visibleCards.map((card) => {
          const visual =
            ICON_MAP[card.slug as ServiceSlug] ?? ICON_MAP['mutual-funds'];
          const Icon = visual.Icon;

          return (
            <Card
              key={card.slug}
              className="group bilingual-flow flex flex-col overflow-hidden p-0 transition-[transform,box-shadow,border-color] duration-200 hover:-translate-y-1 hover:border-[var(--color-primary)]/35 hover:shadow-[var(--shadow-lg)]"
            >
              {/* Top full-bleed editorial visual */}
              <div className="relative aspect-[16/10] w-full overflow-hidden bg-[var(--color-secondary)]">
                <Image
                  src={card.image}
                  alt={card.imageAlt}
                  fill
                  sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#0A1628]/65 via-[#0A1628]/10 to-transparent"
                />

                {/* Top-left category badge */}
                <span
                  className={cn(
                    'absolute top-3 left-3 inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold shadow-xs backdrop-blur-sm',
                    visual.badgeBg,
                  )}
                >
                  {card.categoryLabel}
                </span>

                {/* Bottom-right icon seal */}
                <span
                  className={cn(
                    'absolute right-3 bottom-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-white/60 shadow-sm backdrop-blur-md',
                    visual.iconBg,
                    visual.iconFg,
                  )}
                >
                  <Icon size={20} weight="regular" aria-hidden="true" />
                </span>
              </div>

              {/* Clean scannable body */}
              <div className="flex flex-1 flex-col justify-between p-5">
                <div>
                  <h3 className="text-lg font-bold text-[var(--color-secondary)]">
                    {card.title}
                  </h3>
                  <p className="mt-2 text-sm text-[var(--color-muted-foreground)]">
                    {card.summary}
                  </p>

                  <ul className="mt-4 flex flex-col gap-2 border-t border-[var(--color-border)] pt-3.5">
                    {card.points.slice(0, 2).map((point) => (
                      <li
                        key={point}
                        className="flex items-start gap-2 text-xs font-medium text-[var(--color-foreground)]"
                      >
                        <Check
                          size={14}
                          weight="bold"
                          className="mt-1 shrink-0 text-[var(--color-growth-text)]"
                          aria-hidden="true"
                        />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Card action footer */}
                <div className="mt-5 flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
                  <Link
                    href={`/consultation?topic=${card.slug}`}
                    className="group/btn inline-flex min-h-[42px] w-full items-center justify-center gap-1.5 rounded-lg bg-[var(--color-primary)] px-3.5 py-2 text-center text-xs font-semibold text-white transition-[background-color,transform] duration-200 hover:bg-[var(--color-primary-hover)] active:scale-[0.98] sm:text-sm"
                  >
                    <span>{labels.bookThisService}</span>
                    <ArrowRight
                      size={15}
                      weight="bold"
                      className="shrink-0 transition-transform duration-200 group-hover/btn:translate-x-1"
                      aria-hidden="true"
                    />
                  </Link>
                  <Link
                    href={`/services#${card.anchor}`}
                    className="inline-flex min-h-[36px] w-full items-center justify-center text-xs font-semibold text-[var(--color-primary)] underline-offset-4 hover:underline sm:text-sm"
                  >
                    {labels.learnMore}
                  </Link>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
