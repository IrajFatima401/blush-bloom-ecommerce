import { ProductColor } from '../products/entities/product.entity';

export const SEED_CATEGORIES = [
  { id: 'beauty', name: 'Beauty', emoji: '💄' },
  { id: 'home-decor', name: 'Home Decor', emoji: '🕯️' },
  { id: 'bags', name: 'Bags', emoji: '👜' },
  { id: 'accessories', name: 'Accessories', emoji: '🎀' },
  { id: 'gift-sets', name: 'Gift Sets', emoji: '🎁' },
];

export const SEED_PRODUCTS: {
  name: string;
  description: string;
  categoryId: string;
  price: number;
  oldPrice: number | null;
  rating: number;
  reviewCount: number;
  badge: string | null;
  emoji: string;
  color: ProductColor;
}[] = [
  {
    name: 'Rose Glow Serum',
    description: 'A light brightening serum with rose extract.',
    categoryId: 'beauty',
    price: 1800,
    oldPrice: 2250,
    rating: 4.9,
    reviewCount: 128,
    badge: '-20%',
    emoji: '🧴',
    color: 'pink',
  },
  {
    name: 'Lavender Soy Candle',
    description: 'Hand-poured soy wax candle with a calming lavender scent.',
    categoryId: 'home-decor',
    price: 1200,
    oldPrice: null,
    rating: 4.8,
    reviewCount: 86,
    badge: 'New',
    emoji: '🕯️',
    color: 'lilac',
  },
  {
    name: 'Pastel Canvas Tote',
    description: 'Roomy everyday tote in a soft pastel canvas.',
    categoryId: 'bags',
    price: 2400,
    oldPrice: null,
    rating: 4.4,
    reviewCount: 64,
    badge: null,
    emoji: '👜',
    color: 'peach',
  },
  {
    name: 'Velvet Scrunchie Set',
    description: 'Set of five gentle velvet scrunchies in spring shades.',
    categoryId: 'accessories',
    price: 650,
    oldPrice: null,
    rating: 4.9,
    reviewCount: 212,
    badge: 'Hot',
    emoji: '🎀',
    color: 'pink',
  },
  {
    name: 'Peony Rosewater Mist',
    description: 'Refreshing face mist with real rosewater and peony.',
    categoryId: 'beauty',
    price: 850,
    oldPrice: null,
    rating: 4.7,
    reviewCount: 97,
    badge: null,
    emoji: '🌷',
    color: 'lilac',
  },
  {
    name: 'Ceramic Bloom Vase',
    description: 'Small glazed vase that makes any shelf look prettier.',
    categoryId: 'home-decor',
    price: 2100,
    oldPrice: null,
    rating: 4.8,
    reviewCount: 41,
    badge: 'New',
    emoji: '🏺',
    color: 'peach',
  },
  {
    name: 'Pearl Hair Clips',
    description: 'Pack of six pearl clips for a simple, elegant look.',
    categoryId: 'accessories',
    price: 780,
    oldPrice: null,
    rating: 4.6,
    reviewCount: 133,
    badge: null,
    emoji: '✨',
    color: 'pink',
  },
  {
    name: 'Spring Gift Box',
    description: 'A ready-to-gift box with a candle, mist and scrunchie set.',
    categoryId: 'gift-sets',
    price: 3150,
    oldPrice: 4500,
    rating: 5,
    reviewCount: 74,
    badge: '-30%',
    emoji: '🎁',
    color: 'lilac',
  },
];

export const SEED_PROMO_CODES = [
  { code: 'BLOOM10', discountPercent: 10, isActive: true },
  { code: 'ATELIER15', discountPercent: 15, isActive: true },
];

export const SEED_REVIEWS = [
  {
    name: 'Ayesha K.',
    rating: 5,
    comment:
      'The serum feels light and my skin looks brighter in a week. Packaging was beautiful too.',
  },
  {
    name: 'Sana M.',
    rating: 5,
    comment:
      'Ordered a gift set for my sister and it arrived in two days. She loved it!',
  },
  {
    name: 'Hira R.',
    rating: 4,
    comment:
      'Lovely colours and good quality. The candle smells amazing and lasts long.',
  },
];
