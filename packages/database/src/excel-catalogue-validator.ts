export type RawExcelProductRow = {
  sku: string;
  name: string;
  category: string;
  brand: string;
  rawUnitPackSize: string;
  sellingPriceInr: string;
  mrpInr: string;
  openingStock: string;
  description: string;
  imageUrl: string;
  imageUrlType: string;
  active: string;
};

export type ValidatedCatalogueProduct = {
  sku: string;
  name: string;
  categoryName: string;
  categorySlug: string;
  brand: string | null;
  unitLabel: string;
  pricePaise: number;
  comparePaise: number | null;
  stockQty: number;
  description: string;
  imageUrl: null;
  flaggedImageUrl: string;
  imageFlagReason: string;
  isActive: false;
  isDemo: false;
};

export type ReviewRequiredRow = {
  sku: string;
  name: string;
  categoryName: string;
  brand: string;
  rawUnitPackSize: string;
  sellingPriceInr: string;
  mrpInr: string;
  reasons: string[];
};

export function slugifyCategory(name: string): string {
  return name
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

/**
 * Resolves a single pack-size string ONLY when it is unambiguous:
 * either already a plain non-list string, or a serialized Python/JSON list
 * where every non-empty element is identical.
 */
export function resolveUnambiguousPackSize(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) return null;
  if (!trimmed.startsWith('[')) {
    return trimmed.length <= 30 ? trimmed : null;
  }
  try {
    const normalizedJson = trimmed.replace(/'/g, '"');
    const parsed = JSON.parse(normalizedJson) as unknown;
    if (!Array.isArray(parsed)) return null;
    const unique = [...new Set(parsed.map((v) => String(v).trim()).filter(Boolean))];
    if (unique.length !== 1) return null;
    const value = unique[0]!;
    return value.length <= 30 ? value : null;
  } catch {
    return null;
  }
}

export function cleanProductDescription(name: string): string {
  return `${name.trim()}. Quality grocery product for everyday household use.`;
}

export function parseInrToPaise(raw: string): number | null {
  const num = Number(raw.trim());
  if (!Number.isFinite(num) || num <= 0) return null;
  return Math.round(num * 100);
}

export function classifyImageUrl(url: string): { validFormat: boolean; reason: string } {
  const trimmed = url.trim();
  if (!trimmed) return { validFormat: false, reason: 'MISSING_IMAGE_URL' };
  try {
    const parsed = new URL(trimmed);
    if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
      return { validFormat: false, reason: 'INVALID_PROTOCOL' };
    }
    if (parsed.hostname.includes('loremflickr.com')) {
      return {
        validFormat: true,
        reason: 'UNVERIFIED_DYNAMIC_KEYWORD_IMAGE_AND_TLS_UNVERIFIED',
      };
    }
    return { validFormat: true, reason: 'UNVERIFIED_EXTERNAL_IMAGE' };
  } catch {
    return { validFormat: false, reason: 'INVALID_URL' };
  }
}

export function validateExcelCatalogueRows(rows: RawExcelProductRow[]): {
  validProducts: ValidatedCatalogueProduct[];
  reviewRows: ReviewRequiredRow[];
  duplicateSkus: string[];
  imageUrlWarnings: number;
} {
  const seenSkus = new Set<string>();
  const duplicateSkus: string[] = [];
  const validProducts: ValidatedCatalogueProduct[] = [];
  const reviewRows: ReviewRequiredRow[] = [];
  let imageUrlWarnings = 0;

  for (const row of rows) {
    const reasons: string[] = [];
    const sku = row.sku.trim();
    const name = row.name.trim();
    const categoryName = row.category.trim();
    const brand = row.brand.trim();

    if (sku.length < 2 || sku.length > 60) reasons.push('INVALID_SKU');
    const skuKey = sku.toLowerCase();
    if (seenSkus.has(skuKey)) {
      duplicateSkus.push(sku);
      reasons.push('DUPLICATE_SKU');
    }
    seenSkus.add(skuKey);

    if (name.length < 2 || name.length > 150) reasons.push('INVALID_PRODUCT_NAME');
    if (!categoryName) reasons.push('MISSING_CATEGORY');

    const unitLabel = resolveUnambiguousPackSize(row.rawUnitPackSize);
    if (!unitLabel) reasons.push('AMBIGUOUS_OR_MALFORMED_PACK_SIZE');

    const pricePaise = parseInrToPaise(row.sellingPriceInr);
    if (pricePaise === null) reasons.push('INVALID_SELLING_PRICE');

    const comparePaise = row.mrpInr.trim() ? parseInrToPaise(row.mrpInr) : null;
    if (row.mrpInr.trim() && comparePaise === null) {
      reasons.push('INVALID_MRP');
    } else if (pricePaise !== null && comparePaise !== null && comparePaise < pricePaise) {
      reasons.push('MRP_LESS_THAN_SELLING_PRICE');
    }

    const imageCheck = classifyImageUrl(row.imageUrl);
    if (!imageCheck.validFormat || imageCheck.reason.startsWith('UNVERIFIED')) {
      imageUrlWarnings++;
    }

    if (reasons.length > 0 || !unitLabel || pricePaise === null) {
      reviewRows.push({
        sku,
        name,
        categoryName,
        brand,
        rawUnitPackSize: row.rawUnitPackSize,
        sellingPriceInr: row.sellingPriceInr,
        mrpInr: row.mrpInr,
        reasons,
      });
      continue;
    }

    validProducts.push({
      sku,
      name,
      categoryName,
      categorySlug: slugifyCategory(categoryName),
      brand: brand || null,
      unitLabel,
      pricePaise,
      comparePaise,
      stockQty: 0,
      description: cleanProductDescription(name),
      imageUrl: null,
      flaggedImageUrl: row.imageUrl.trim(),
      imageFlagReason: imageCheck.reason,
      isActive: false,
      isDemo: false,
    });
  }

  return { validProducts, reviewRows, duplicateSkus, imageUrlWarnings };
}
