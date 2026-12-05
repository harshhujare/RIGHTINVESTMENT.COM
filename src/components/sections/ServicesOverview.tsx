import { getTranslations } from 'next-intl/server';
import { getServiceVisual } from '@/lib/services-meta';
import {
  ServicesOverviewGrid,
  type ServiceCardItem,
} from './ServicesOverviewGrid';

export async function ServicesOverview() {
  const t = await getTranslations('home.services');
  const common = await getTranslations('common');

  const rawCards = t.raw('cards') as Array<{
    slug: string;
    anchor: string;
    title: string;
    imageAlt: string;
    summary: string;
    points: string[];
  }>;

  const cards: ServiceCardItem[] = rawCards.map((card) => {
    const visual = getServiceVisual(card.slug);
    return {
      slug: card.slug,
      anchor: card.anchor,
      title: card.title,
      summary: card.summary,
      points: card.points,
      image: visual.image,
      imageAlt: card.imageAlt,
      category: visual.category,
      categoryLabel:
        visual.category === 'wealth'
          ? t('categoryWealth')
          : t('categoryCore'),
    };
  });

  return (
    <section className="bg-[var(--color-background)] py-14 sm:py-16 lg:py-20">
      <div className="mx-auto max-w-[1240px] px-4 sm:px-6">
        <div className="max-w-[65ch]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[var(--color-primary)]">
            {t('eyebrow')}
          </p>
          <h2 className="heading-balance mt-2 text-2xl font-bold text-[var(--color-secondary)] sm:text-3xl">
            {t('heading')}
          </h2>
          <p className="mt-3 text-base text-[var(--color-muted-foreground)]">
            {t('subtitle')}
          </p>
        </div>

        <ServicesOverviewGrid
          cards={cards}
          labels={{
            filterAll: t('filterAll'),
            filterCore: t('filterCore'),
            filterWealth: t('filterWealth'),
            bookThisService: common('bookThisService'),
            learnMore: common('learnMore'),
          }}
        />
      </div>
    </section>
  );
}
