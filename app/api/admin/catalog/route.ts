import { NextResponse } from "next/server";

import { type Product } from "@/core/catalog";
import { hasAdminSession } from "@/core/admin-auth";
import {
  isImageDataUrl,
  removeProductImageByRef,
  uploadProductImageFromDataUrl
} from "@/core/product-image-storage";
import {
  coerceProductPayload,
  fromProductRow,
  sortProducts,
  toProductRow
} from "@/core/product-helpers";
import {
  createServiceSupabaseClient,
  hasServiceSupabaseConfig
} from "@/core/supabase-server";

export async function POST(request: Request) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Sesiunea de admin a expirat." }, { status: 401 });
  }

  if (!hasServiceSupabaseConfig()) {
    return NextResponse.json(
      { error: "Lipsesc cheile server-side pentru Supabase." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as { products?: unknown[] } | null;

  if (!Array.isArray(body?.products) || !body.products.length) {
    return NextResponse.json({ error: "Catalogul trimis este gol." }, { status: 400 });
  }

  const products = body.products
    .map((entry) => coerceProductPayload(entry))
    .filter((product): product is Product => Boolean(product));

  if (!products.length || products.length !== body.products.length) {
    return NextResponse.json(
      { error: "Cel putin un produs din catalog este invalid." },
      { status: 400 }
    );
  }

  const uploadedImageRefs: string[] = [];

  try {
    const supabase = createServiceSupabaseClient();
    const { data: existingRows, error: existingError } = await supabase
      .from("products")
      .select("id, image_url");

    if (existingError) {
      return NextResponse.json(
        { error: "Catalogul curent nu a putut fi citit din Supabase." },
        { status: 500 }
      );
    }

    const existingImageById = new Map(
      (existingRows ?? []).map((row) => [row.id, row.image_url ?? null])
    );
    const normalizedProducts: Product[] = [];

    for (const product of products) {
      let nextImage = product.image ?? null;

      if (nextImage && isImageDataUrl(nextImage)) {
        const uploadedImage = await uploadProductImageFromDataUrl(supabase, product.id, nextImage);
        nextImage = uploadedImage.imageRef;
        uploadedImageRefs.push(uploadedImage.imageRef);
      }

      normalizedProducts.push({ ...product, image: nextImage });
    }

    const incomingRows = normalizedProducts.map((product) => toProductRow(product));
    const incomingIds = new Set(incomingRows.map((row) => row.id));
    const idsToDelete = (existingRows ?? [])
      .map((row) => row.id)
      .filter((id) => !incomingIds.has(id));

    const { error: upsertError } = await supabase
      .from("products")
      .upsert(incomingRows, { onConflict: "id" });

    if (upsertError) {
      await Promise.all(
        uploadedImageRefs.map((imageRef) => removeProductImageByRef(supabase, imageRef))
      );

      return NextResponse.json(
        { error: "Catalogul nu a putut fi sincronizat in Supabase." },
        { status: 500 }
      );
    }

    await Promise.all(
      normalizedProducts.map(async (product) => {
        const previousImage = existingImageById.get(product.id) ?? null;
        const nextImage = product.image ?? null;

        if (previousImage && previousImage !== nextImage) {
          await removeProductImageByRef(supabase, previousImage);
        }
      })
    );

    if (idsToDelete.length) {
      const deletedImageRefs = idsToDelete
        .map((id) => existingImageById.get(id) ?? null)
        .filter(Boolean);
      const { error: deleteError } = await supabase.from("products").delete().in("id", idsToDelete);

      if (deleteError) {
        return NextResponse.json(
          { error: "Catalogul a fost actualizat doar partial." },
          { status: 500 }
        );
      }

      await Promise.all(
        deletedImageRefs.map((imageRef) => removeProductImageByRef(supabase, imageRef))
      );
    }

    const { data: refreshedRows, error: refreshedError } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("featured", { ascending: false })
      .order("collection", { ascending: true })
      .order("name", { ascending: true });

    if (refreshedError) {
      return NextResponse.json(
        { error: "Catalogul a fost salvat, dar nu a mai putut fi recitit." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      products: sortProducts((refreshedRows ?? []).map((row) => fromProductRow(row)))
    });
  } catch (error) {
    if (uploadedImageRefs.length) {
      const supabase = createServiceSupabaseClient();
      await Promise.all(
        uploadedImageRefs.map((imageRef) => removeProductImageByRef(supabase, imageRef))
      );
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Catalogul nu a putut fi sincronizat in Supabase."
      },
      { status: 500 }
    );
  }
}
