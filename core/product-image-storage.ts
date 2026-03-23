import "server-only";

import type { SupabaseClient } from "@supabase/supabase-js";
import { randomUUID } from "node:crypto";

import { parseStorageImageRef, toStorageImageRef } from "@/core/product-images";
import { slugify } from "@/core/utils";

const DEFAULT_PRODUCT_IMAGES_BUCKET = process.env.SUPABASE_PRODUCT_IMAGES_BUCKET?.trim() || "product-images";
const PRODUCT_IMAGE_FILE_SIZE_LIMIT = 6 * 1024 * 1024;
const PRODUCT_IMAGE_ALLOWED_MIME_TYPES = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/gif"
];

const MIME_EXTENSION_MAP: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
  "image/avif": "avif",
  "image/gif": "gif"
};

function getProductImagesBucket() {
  return DEFAULT_PRODUCT_IMAGES_BUCKET;
}

function isBucketMissingMessage(message?: string) {
  return /not found|does not exist|404/i.test(message ?? "");
}

function parseImageDataUrl(value: string) {
  const match = value.match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,([\s\S]+)$/);

  if (!match) {
    return null;
  }

  const mimeType = match[1];
  const base64Payload = match[2];
  const extension = MIME_EXTENSION_MAP[mimeType];

  if (!extension || !PRODUCT_IMAGE_ALLOWED_MIME_TYPES.includes(mimeType)) {
    throw new Error("Imaginea trebuie sa fie JPG, PNG, WEBP, AVIF sau GIF.");
  }

  const buffer = Buffer.from(base64Payload, "base64");

  if (!buffer.byteLength) {
    throw new Error("Imaginea incarcata este goala.");
  }

  if (buffer.byteLength > PRODUCT_IMAGE_FILE_SIZE_LIMIT) {
    throw new Error("Imaginea este prea mare. Limita actuala este 6 MB.");
  }

  return { buffer, extension, mimeType };
}

export function isImageDataUrl(value?: string | null) {
  return Boolean(value?.startsWith("data:image/"));
}

export async function ensureProductImagesBucket(supabase: SupabaseClient) {
  const bucket = getProductImagesBucket();
  const { data, error } = await supabase.storage.getBucket(bucket);

  if (error) {
    if (!isBucketMissingMessage(error.message)) {
      throw new Error("Bucket-ul pentru imaginile produselor nu a putut fi verificat.");
    }

    const { error: createError } = await supabase.storage.createBucket(bucket, {
      public: true,
      fileSizeLimit: PRODUCT_IMAGE_FILE_SIZE_LIMIT,
      allowedMimeTypes: PRODUCT_IMAGE_ALLOWED_MIME_TYPES
    });

    if (createError) {
      throw new Error("Bucket-ul pentru imaginile produselor nu a putut fi creat.");
    }

    return bucket;
  }

  const sameMimeTypes =
    JSON.stringify(data.allowed_mime_types ?? []) ===
    JSON.stringify(PRODUCT_IMAGE_ALLOWED_MIME_TYPES);
  const sameSizeLimit = (data.file_size_limit ?? null) === PRODUCT_IMAGE_FILE_SIZE_LIMIT;

  if (!data.public || !sameMimeTypes || !sameSizeLimit) {
    const { error: updateError } = await supabase.storage.updateBucket(bucket, {
      public: true,
      fileSizeLimit: PRODUCT_IMAGE_FILE_SIZE_LIMIT,
      allowedMimeTypes: PRODUCT_IMAGE_ALLOWED_MIME_TYPES
    });

    if (updateError) {
      throw new Error("Bucket-ul pentru imaginile produselor nu a putut fi actualizat.");
    }
  }

  return bucket;
}

export async function uploadProductImageFromDataUrl(
  supabase: SupabaseClient,
  productId: string,
  dataUrl: string
) {
  const parsed = parseImageDataUrl(dataUrl);

  if (!parsed) {
    throw new Error("Imaginea selectata nu a putut fi citita.");
  }

  const bucket = await ensureProductImagesBucket(supabase);
  const safeProductId = slugify(productId) || "product";
  const path = `${safeProductId}/${Date.now()}-${randomUUID()}.${parsed.extension}`;

  const { error } = await supabase.storage.from(bucket).upload(path, parsed.buffer, {
    contentType: parsed.mimeType,
    cacheControl: "31536000",
    upsert: false
  });

  if (error) {
    throw new Error("Imaginea nu a putut fi urcata in Supabase Storage.");
  }

  return {
    bucket,
    path,
    imageRef: toStorageImageRef(bucket, path)
  };
}

export async function removeProductImageByRef(
  supabase: SupabaseClient,
  imageRef?: string | null
) {
  const parsed = parseStorageImageRef(imageRef);

  if (!parsed) {
    return;
  }

  const { error } = await supabase.storage.from(parsed.bucket).remove([parsed.path]);

  if (error && !isBucketMissingMessage(error.message)) {
    console.error("Failed to remove product image from storage:", error.message);
  }
}
