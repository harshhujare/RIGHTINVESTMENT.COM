export type ServiceSlug =
  | 'mutual-funds'
  | 'financial-planning'
  | 'insurance'
  | 'tax-portfolio'
  | 'pms'
  | 'aif'
  | 'listed-equity'
  | 'unlisted-equity';

export type ServiceCategory = 'core' | 'wealth';

export interface ServiceVisualMeta {
  slug: ServiceSlug;
  image: string;
  category: ServiceCategory;
  badgeVariant: 'growth' | 'primary' | 'gold';
}

export const SERVICE_VISUALS: Record<ServiceSlug, ServiceVisualMeta> = {
  'mutual-funds': {
    slug: 'mutual-funds',
    image: '/images/services/mutual-funds.jpg',
    category: 'core',
    badgeVariant: 'growth',
  },
  'financial-planning': {
    slug: 'financial-planning',
    image: '/images/services/financial-planning.jpg',
    category: 'core',
    badgeVariant: 'primary',
  },
  insurance: {
    slug: 'insurance',
    image: '/images/services/insurance.jpg',
    category: 'core',
    badgeVariant: 'growth',
  },
  'tax-portfolio': {
    slug: 'tax-portfolio',
    image: '/images/services/tax-portfolio.jpg',
    category: 'core',
    badgeVariant: 'primary',
  },
  pms: {
    slug: 'pms',
    image: '/images/services/pms.jpg',
    category: 'wealth',
    badgeVariant: 'gold',
  },
  aif: {
    slug: 'aif',
    image: '/images/services/aif.jpg',
    category: 'wealth',
    badgeVariant: 'gold',
  },
  'listed-equity': {
    slug: 'listed-equity',
    image: '/images/services/listed-equity.jpg',
    category: 'wealth',
    badgeVariant: 'primary',
  },
  'unlisted-equity': {
    slug: 'unlisted-equity',
    image: '/images/services/unlisted-equity.jpg',
    category: 'wealth',
    badgeVariant: 'gold',
  },
};

export function getServiceVisual(slug: string): ServiceVisualMeta {
  return (
    SERVICE_VISUALS[slug as ServiceSlug] ?? SERVICE_VISUALS['mutual-funds']
  );
}
