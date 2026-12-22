import { API } from './api';

export function formatPaise(paise: number): string {
  const rupees = paise / 100;
  return Number.isInteger(rupees) ? `₹${rupees}` : `₹${rupees.toFixed(2)}`;
}

export function getDiscountPercent(pricePaise: number, comparePaise?: number | null): number | null {
  if (!comparePaise || comparePaise <= pricePaise) return null;
  const pct = Math.round(((comparePaise - pricePaise) / comparePaise) * 100);
  return pct > 0 ? pct : null;
}

export function resolveImageUrl(url?: string | null): string | null {
  const trimmed = url?.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('https://') || trimmed.startsWith('http://')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return API ? `${API}${trimmed}` : null;
  }
  return null;
}

export type CategoryVisual = {
  icon: string;
  bg: string;
  tint: string;
};

const CATEGORY_VISUALS: Record<string, CategoryVisual> = {
  'atta-rice-flours': { icon: 'grain', bg: '#FEF3C7', tint: '#B45309' },
  'atta-flours': { icon: 'grain', bg: '#FEF3C7', tint: '#B45309' },
  'rice-grains': { icon: 'rice', bg: '#FEF3C7', tint: '#92400E' },
  'pulses-lentils': { icon: 'seed-outline', bg: '#FFEDD5', tint: '#C2410C' },
  'dal-pulses': { icon: 'seed-outline', bg: '#FFEDD5', tint: '#C2410C' },
  'cooking-oils-ghee': { icon: 'oil', bg: '#FEF9C3', tint: '#A16207' },
  'cooking-oils': { icon: 'oil', bg: '#FEF9C3', tint: '#A16207' },
  'spices-masalas': { icon: 'chili-mild', bg: '#FEE2E2', tint: '#B91C1C' },
  'spices': { icon: 'chili-mild', bg: '#FEE2E2', tint: '#B91C1C' },
  'salt-sugar-sweeteners': { icon: 'spoon-sugar', bg: '#F3F4F6', tint: '#4B5563' },
  'dairy-bakery': { icon: 'bottle-soda-classic-outline', bg: '#E0F2FE', tint: '#0369A1' },
  'dairy': { icon: 'bottle-soda-classic-outline', bg: '#E0F2FE', tint: '#0369A1' },
  'breakfast-cereals': { icon: 'bowl-mix-outline', bg: '#FEF3C7', tint: '#D97706' },
  'beverages-tea-coffee': { icon: 'coffee-outline', bg: '#F3E8FF', tint: '#7E22CE' },
  'beverages': { icon: 'coffee-outline', bg: '#F3E8FF', tint: '#7E22CE' },
  'biscuits-cookies-chocolates': { icon: 'cookie-outline', bg: '#FCE7F3', tint: '#BE185D' },
  'biscuits': { icon: 'cookie-outline', bg: '#FCE7F3', tint: '#BE185D' },
  'snacks-namkeen': { icon: 'food-croissant', bg: '#FFEDD5', tint: '#EA580C' },
  'snacks': { icon: 'food-croissant', bg: '#FFEDD5', tint: '#EA580C' },
  'instant-foods-ready-to-cook': { icon: 'noodles', bg: '#FEE2E2', tint: '#DC2626' },
  'noodles-pasta': { icon: 'noodles', bg: '#FEE2E2', tint: '#DC2626' },
  'sauces-spreads-condiments': { icon: 'bottle-tonic-outline', bg: '#DCFCE7', tint: '#15803D' },
  'dry-fruits-nuts': { icon: 'peanut-outline', bg: '#FEF3C7', tint: '#92400E' },
  'fresh-produce-vegetables': { icon: 'carrot', bg: '#DCFCE7', tint: '#15803D' },
  'fresh-produce-fruits': { icon: 'food-apple-outline', bg: '#FFE4E6', tint: '#E11D48' },
  'personal-care-hygiene': { icon: 'hand-wash-outline', bg: '#E0E7FF', tint: '#4338CA' },
  'personal-care': { icon: 'hand-wash-outline', bg: '#E0E7FF', tint: '#4338CA' },
  'home-cleaning-household': { icon: 'spray-bottle', bg: '#CCFBF1', tint: '#0F766E' },
  'household-essentials': { icon: 'spray-bottle', bg: '#CCFBF1', tint: '#0F766E' },
  'pooja-miscellaneous': { icon: 'candle', bg: '#FEF3C7', tint: '#D97706' },
  'baby-pet-essentials': { icon: 'baby-carriage', bg: '#E0F2FE', tint: '#0284C7' },
};

export function getCategoryVisual(slug: string): CategoryVisual {
  return (
    CATEGORY_VISUALS[slug] ?? {
      icon: 'basket-outline',
      bg: '#E7F3EC',
      tint: '#18683C',
    }
  );
}
