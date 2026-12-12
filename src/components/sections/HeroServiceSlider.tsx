import { getLocale, getTranslations } from 'next-intl/server';
import type { AppLocale } from '@/i18n/routing';
import { getWhatsAppHref, normalizeTopic } from '@/lib/compliance';
import { getServiceVisual } from '@/lib/services-meta';
import {
  HeroServiceSliderClient,
  type HeroSlideItem,
} from './HeroServiceSliderClient';

export async function HeroServiceSlider() {
  const locale = (await getLocale()) as AppLocale;
  const sliderT = await getTranslations('home.slider');
  const servicesT = await getTranslations('home.services');

  const cards = servicesT.raw('cards') as Array<{
    slug: string;
    anchor: string;
    shortTitle: string;
    title: string;
    imageAlt: string;
    summary: string;
    points: string[];
  }>;

  const slides: HeroSlideItem[] = cards.map((card) => {
    const visual = getServiceVisual(card.slug);
    return {
      slug: card.slug,
      anchor: card.anchor,
      shortTitle: card.shortTitle,
      title: card.title,
      summary: card.summary,
      points: card.points,
      image: visual.image,
      imageAlt: card.imageAlt,
      whatsappHref: getWhatsAppHref(locale, normalizeTopic(card.slug)),
      categoryLabel:
        visual.category === 'wealth'
          ? sliderT('categories.wealth')
          : sliderT('categories.core'),
    };
  });

  return (
    <HeroServiceSliderClient
      slides={slides}
      labels={{
        eyebrow: sliderT('eyebrow'),
        prevLabel: sliderT('prevLabel'),
        nextLabel: sliderT('nextLabel'),
        exploreCta: sliderT('exploreCta'),
        bookCta: sliderT('bookCta'),
        allServicesHint: sliderT('allServicesHint'),
      }}
    />
  );
}
