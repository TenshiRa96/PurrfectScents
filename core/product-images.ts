import type { Product } from "@/core/catalog";

const STORAGE_REF_PREFIX = "storage://";

const PRODUCT_IMAGE_MAP: Record<string, string> = {
  "lavender-mist": "/images/catalogue-extract/p02-02-922x615.png",
  "vanilla-paws": "/images/catalogue-extract/p02-04-922x615.png",
  "lemon-breeze": "/images/catalogue-extract/p03-06-922x615.png",
  "coffee-break": "/images/catalogue-extract/p03-02-922x615.png",
  "black-cherry-wardrobe": "/images/catalogue-extract/p03-04-922x615.png",
  "pink-blossom": "/images/catalogue-extract/p04-02-922x615.png",
  "pure-cotton": "/images/catalogue-extract/p04-04-922x615.png",
  "joie-de-vivre-wardrobe": "/images/catalogue-extract/p04-06-922x615.png",
  "blooming-crystal": "/images/catalogue-extract/p05-03-922x615.png",
  "purrfect-berry-jar": "/images/catalogue-extract/p05-05-922x615.png",
  "mandarin-puree": "/images/catalogue-extract/p06-07-922x615.png",
  "roasted-espresso": "/images/catalogue-extract/p06-03-922x615.png",
  "black-cherry-sorbet": "/images/catalogue-extract/p06-05-922x615.png",
  "joie-de-vivre-melt": "/images/catalogue-extract/p07-04-889x593.png",
  "mandarin-bliss": "/images/catalogue-extract/p07-02-922x615.png",
  "cloud-nine": "/images/catalogue-extract/p08-06-922x615.png",
  "vanilla-bliss": "/images/catalogue-extract/p08-02-922x615.png",
  "strawberry-bliss": "/images/catalogue-extract/p08-04-922x615.png",
  "eternal-spring": "/images/catalogue-extract/p09-06-864x576.png",
  "trio-blossom-bowl": "/images/catalogue-extract/p09-03-922x615.png",
  "bubble-joy": "/images/catalogue-extract/p09-04-922x615.png",
  "baby-bear": "/images/catalogue-extract/p10-06-886x591.png",
  "endless-petal": "/images/catalogue-extract/p10-02-922x615.png",
  "purrfect-love": "/images/catalogue-extract/p10-04-922x615.png",
  "royal-rose": "/images/catalogue-extract/p10-08-922x615.png",
  "buchet-de-lalele": "/images/catalogue-extract/p12-06-922x615.png",
  "fir-de-lalea": "/images/catalogue-extract/p12-02-581x871.png",
  "martisor-margareta": "/images/catalogue-extract/p12-05-889x593.png",
  "martisor-wardrobe-freshener": "/images/catalogue-extract/p12-08-916x611.png"
};

function getSupabasePublicUrl() {
  return process.env.NEXT_PUBLIC_SUPABASE_URL?.replace(/\/$/, "") ?? null;
}

function encodeStoragePath(path: string) {
  return path
    .split("/")
    .map((segment) => encodeURIComponent(segment))
    .join("/");
}

export function toStorageImageRef(bucket: string, path: string) {
  return `${STORAGE_REF_PREFIX}${bucket}/${path}`;
}

export function parseStorageImageRef(image?: string | null) {
  if (!image?.startsWith(STORAGE_REF_PREFIX)) {
    return null;
  }

  const withoutPrefix = image.slice(STORAGE_REF_PREFIX.length);
  const separatorIndex = withoutPrefix.indexOf("/");

  if (separatorIndex <= 0) {
    return null;
  }

  const bucket = withoutPrefix.slice(0, separatorIndex);
  const path = withoutPrefix.slice(separatorIndex + 1);

  if (!bucket || !path) {
    return null;
  }

  return { bucket, path };
}

export function resolveProductImageSource(image?: string | null) {
  if (!image?.trim()) {
    return null;
  }

  const storageRef = parseStorageImageRef(image);
  const supabaseUrl = getSupabasePublicUrl();

  if (storageRef) {
    if (!supabaseUrl) {
      return null;
    }

    return `${supabaseUrl}/storage/v1/object/public/${storageRef.bucket}/${encodeStoragePath(storageRef.path)}`;
  }

  return image;
}

export function getCatalogFallbackImage(productId: string) {
  return PRODUCT_IMAGE_MAP[productId] ?? null;
}

export function getProductImage(product: Pick<Product, "id" | "image">) {
  return resolveProductImageSource(product.image) ?? getCatalogFallbackImage(product.id);
}
