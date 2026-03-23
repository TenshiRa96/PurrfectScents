import {
  DEFAULT_PRODUCTS,
  type Product,
  type ProductAccent,
  type ProductCategory
} from "@/core/catalog";
import { slugify } from "@/core/utils";

const PRODUCT_CATEGORIES = new Set<ProductCategory>([
  "wardrobe-freshener",
  "candle",
  "wax-melt",
  "event-favor",
  "seasonal"
]);

const PRODUCT_ACCENTS = new Set<ProductAccent>([
  "lavender",
  "amber",
  "blush",
  "sage",
  "berry",
  "cloud"
]);

const collator = new Intl.Collator("ro", {
  sensitivity: "base"
});

export type ProductRow = {
  id: string;
  slug: string;
  name: string;
  english_name: string | null;
  category: ProductCategory;
  collection: string;
  short_description: string;
  scent: string;
  price: number | string;
  price_prefix: "de la" | null;
  weight: string | null;
  duration: string | null;
  packaging: string | null;
  details: string[] | null;
  tags: string[] | null;
  accent: ProductAccent;
  featured: boolean | null;
  seasonal: boolean | null;
  made_to_order: boolean | null;
  image_url: string | null;
  is_active?: boolean | null;
};

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(value: unknown) {
  const normalized = readString(value);
  return normalized || undefined;
}

function readStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => readString(entry))
    .filter(Boolean);
}

export function sortProducts(products: Product[]) {
  return [...products].sort((left, right) => {
    const featuredDelta = Number(Boolean(right.featured)) - Number(Boolean(left.featured));

    if (featuredDelta !== 0) {
      return featuredDelta;
    }

    const collectionDelta = collator.compare(left.collection, right.collection);

    if (collectionDelta !== 0) {
      return collectionDelta;
    }

    return collator.compare(left.name, right.name);
  });
}

export function fromProductRow(row: ProductRow): Product {
  const category = PRODUCT_CATEGORIES.has(row.category) ? row.category : "candle";
  const accent = PRODUCT_ACCENTS.has(row.accent) ? row.accent : "lavender";

  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    englishName: row.english_name ?? undefined,
    category,
    collection: row.collection,
    shortDescription: row.short_description,
    scent: row.scent,
    price: Number(row.price) || 0,
    pricePrefix: row.price_prefix ?? undefined,
    weight: row.weight ?? undefined,
    duration: row.duration ?? undefined,
    packaging: row.packaging ?? undefined,
    details: row.details ?? [],
    tags: row.tags ?? [],
    accent,
    featured: Boolean(row.featured),
    seasonal: Boolean(row.seasonal),
    madeToOrder: Boolean(row.made_to_order),
    image: row.image_url ?? null
  };
}

export function toProductRow(product: Product): ProductRow {
  return {
    id: product.id,
    slug: product.slug,
    name: product.name,
    english_name: product.englishName ?? null,
    category: product.category,
    collection: product.collection,
    short_description: product.shortDescription,
    scent: product.scent,
    price: product.price,
    price_prefix: product.pricePrefix ?? null,
    weight: product.weight ?? null,
    duration: product.duration ?? null,
    packaging: product.packaging ?? null,
    details: product.details,
    tags: product.tags,
    accent: product.accent,
    featured: Boolean(product.featured),
    seasonal: Boolean(product.seasonal),
    made_to_order: Boolean(product.madeToOrder),
    image_url: product.image ?? null,
    is_active: true
  };
}

export function coerceProductPayload(value: unknown): Product | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const name = readString(record.name);
  const category = readString(record.category) as ProductCategory;
  const accent = readString(record.accent) as ProductAccent;
  const collection = readString(record.collection);
  const shortDescription = readString(record.shortDescription);
  const scent = readString(record.scent);
  const price = Number(record.price);

  if (
    !name ||
    !collection ||
    !shortDescription ||
    !scent ||
    !PRODUCT_CATEGORIES.has(category) ||
    !PRODUCT_ACCENTS.has(accent) ||
    !Number.isFinite(price)
  ) {
    return null;
  }

  const slug = slugify(readString(record.slug) || name);
  const id = slugify(readString(record.id) || slug);
  const pricePrefix = readString(record.pricePrefix);

  return {
    id,
    slug,
    name,
    englishName: readOptionalString(record.englishName),
    category,
    collection,
    shortDescription,
    scent,
    price,
    pricePrefix: pricePrefix === "de la" ? "de la" : undefined,
    weight: readOptionalString(record.weight),
    duration: readOptionalString(record.duration),
    packaging: readOptionalString(record.packaging),
    details: readStringArray(record.details),
    tags: readStringArray(record.tags),
    accent,
    featured: Boolean(record.featured),
    seasonal: Boolean(record.seasonal),
    madeToOrder: Boolean(record.madeToOrder),
    image: readOptionalString(record.image) ?? null
  };
}

export const DEFAULT_PRODUCT_LOOKUP = new Map(
  DEFAULT_PRODUCTS.map((product) => [product.id, product])
);
