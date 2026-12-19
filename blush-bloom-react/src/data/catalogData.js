export const CATEGORY_META = {
  all: { name: 'All Objects', subtitle: 'Complete Collection' },
  beauty: { name: 'Botanical Skin', subtitle: 'Serums & Hydrosols' },
  'home-decor': { name: 'Home Sanctuary', subtitle: 'Candles & Ceramics' },
  bags: { name: 'Carry Goods', subtitle: 'Organic Canvas' },
  accessories: { name: 'Silk & Pearl', subtitle: 'Hair & Adornments' },
  'gift-sets': { name: 'Curated Rituals', subtitle: 'Signature Coffrets' },
};

const PRODUCT_PRESENTATION = {
  1: {
    sku: 'MBB-SKN-01',
    artwork: 'serum',
    tone: 'terracotta',
    notes: 'Damask Rose • Squalane • Niacinamide',
    editions: ['30 ml Standard', '50 ml Atelier (+Rs. 650)'],
  },
  2: {
    sku: 'MBB-HOM-02',
    artwork: 'candle',
    tone: 'sage',
    notes: 'Wild Lavender • Cedarwood • Beeswax Soy',
    editions: ['180 g Single Wick', '320 g Double Wick (+Rs. 700)'],
  },
  3: {
    sku: 'MBB-BAG-03',
    artwork: 'tote',
    tone: 'sand',
    notes: '16 oz Unbleached Duck • Brass Rivets',
    editions: ['Natural Ecru', 'Warm Clay'],
  },
  4: {
    sku: 'MBB-ACC-04',
    artwork: 'silk',
    tone: 'rose',
    notes: '22-Momme Pure Silk • Anti-Crease',
    editions: ['Blush / Oat / Espresso', 'Champagne Monochrome'],
  },
  5: {
    sku: 'MBB-SKN-05',
    artwork: 'mist',
    tone: 'sage',
    notes: 'White Peony • Rosewater • Panthenol',
    editions: ['100 ml Fine Atomizer', '50 ml Travel Mist'],
  },
  6: {
    sku: 'MBB-HOM-06',
    artwork: 'vase',
    tone: 'sand',
    notes: 'Raw Matte Terracotta • Wheel-Thrown',
    editions: ['Warm Chalk Glaze', 'Raw Sienna'],
  },
  7: {
    sku: 'MBB-ACC-07',
    artwork: 'pearl',
    tone: 'rose',
    notes: 'Lustrous Nacre • 18k Vermeil Clasp',
    editions: ['Set of 4 Pins', 'Set of 6 Pins (+Rs. 280)'],
  },
  8: {
    sku: 'MBB-GFT-08',
    artwork: 'coffret',
    tone: 'terracotta',
    notes: 'Candle + Hydrosol Mist + Silk Trio',
    editions: ['Signature Linen Box', 'Personalized Calligraphy (+Rs. 200)'],
  },
};

const FALLBACK_VISUAL_BY_CATEGORY = {
  beauty: { artwork: 'serum', tone: 'terracotta', notes: 'Small-Batch Botanical Extract' },
  'home-decor': { artwork: 'candle', tone: 'sage', notes: 'Hand-Poured Sanctuary Object' },
  bags: { artwork: 'tote', tone: 'sand', notes: 'Unbleached Organic Canvas' },
  accessories: { artwork: 'silk', tone: 'rose', notes: 'Hand-Finished Atelier Piece' },
  'gift-sets': { artwork: 'coffret', tone: 'terracotta', notes: 'Keepsake Presentation Box' },
};

const TONE_BY_COLOR = {
  pink: 'rose',
  lilac: 'terracotta',
  peach: 'sand',
};

export function enrichProductFromApi(apiProduct) {
  const preset = PRODUCT_PRESENTATION[apiProduct.id];
  const catFallback =
    FALLBACK_VISUAL_BY_CATEGORY[apiProduct.categoryId] ||
    FALLBACK_VISUAL_BY_CATEGORY.beauty;

  return {
    id: apiProduct.id,
    sku: preset?.sku || `MBB-PG-${String(apiProduct.id).padStart(2, '0')}`,
    name: apiProduct.name,
    description: apiProduct.description,
    categoryId: apiProduct.categoryId,
    category: CATEGORY_META[apiProduct.categoryId]?.name || apiProduct.category || apiProduct.categoryId,
    price: Number(apiProduct.price),
    oldPrice: apiProduct.oldPrice ? Number(apiProduct.oldPrice) : undefined,
    rating: Number(apiProduct.rating ?? 5),
    reviewCount: Number(apiProduct.reviewCount ?? 0),
    badge: apiProduct.badge || undefined,
    emoji: apiProduct.emoji || '🌸',
    color: apiProduct.color || 'pink',
    artwork: preset?.artwork || catFallback.artwork,
    tone: preset?.tone || TONE_BY_COLOR[apiProduct.color] || catFallback.tone,
    notes: preset?.notes || catFallback.notes,
    editions: preset?.editions || ['Standard Edition', 'Gift Wrapped (+Rs. 250)'],
  };
}

export function enrichCategoryList(apiCategories = []) {
  const mapped = apiCategories.map((cat) => ({
    id: cat.id,
    name: CATEGORY_META[cat.id]?.name || cat.name,
    apiName: cat.name,
    subtitle: CATEGORY_META[cat.id]?.subtitle || 'Atelier Department',
    emoji: cat.emoji,
  }));

  return [{ id: 'all', ...CATEGORY_META.all }, ...mapped];
}

export function getArtworkForCategory(categoryId, color) {
  const catFallback =
    FALLBACK_VISUAL_BY_CATEGORY[categoryId] || FALLBACK_VISUAL_BY_CATEGORY.beauty;
  return {
    artwork: catFallback.artwork,
    tone: TONE_BY_COLOR[color] || catFallback.tone,
  };
}

export const FREE_DELIVERY_THRESHOLD = 3000;
export const STANDARD_DELIVERY_FEE = 250;
export const PKR_TO_USD_RATE = 278;
