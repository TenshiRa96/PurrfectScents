import { NextResponse } from "next/server";

import { hasAdminSession } from "@/core/admin-auth";
import {
  isImageDataUrl,
  removeProductImageByRef,
  uploadProductImageFromDataUrl
} from "@/core/product-image-storage";
import { coerceProductPayload, fromProductRow, toProductRow } from "@/core/product-helpers";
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

  const body = (await request.json().catch(() => null)) as { product?: unknown } | null;
  const product = coerceProductPayload(body?.product);

  if (!product) {
    return NextResponse.json({ error: "Datele produsului sunt invalide." }, { status: 400 });
  }

  let uploadedImageRef: string | null = null;

  try {
    const supabase = createServiceSupabaseClient();
    const { data: existingProduct } = await supabase
      .from("products")
      .select("image_url")
      .eq("id", product.id)
      .maybeSingle();

    const previousImage = existingProduct?.image_url ?? null;
    let nextImage = product.image ?? null;

    if (nextImage && isImageDataUrl(nextImage)) {
      const uploadedImage = await uploadProductImageFromDataUrl(supabase, product.id, nextImage);
      nextImage = uploadedImage.imageRef;
      uploadedImageRef = uploadedImage.imageRef;
    }

    const { data, error } = await supabase
      .from("products")
      .upsert(toProductRow({ ...product, image: nextImage }), { onConflict: "id" })
      .select("*")
      .single();

    if (error || !data) {
      if (uploadedImageRef) {
        await removeProductImageByRef(supabase, uploadedImageRef);
      }

      return NextResponse.json(
        { error: "Produsul nu a putut fi salvat in Supabase." },
        { status: 500 }
      );
    }

    if (previousImage && previousImage !== nextImage) {
      await removeProductImageByRef(supabase, previousImage);
    }

    return NextResponse.json({
      product: fromProductRow(data)
    });
  } catch (error) {
    if (uploadedImageRef) {
      const supabase = createServiceSupabaseClient();
      await removeProductImageByRef(supabase, uploadedImageRef);
    }

    return NextResponse.json(
      {
        error:
          error instanceof Error
            ? error.message
            : "Produsul nu a putut fi salvat in Supabase."
      },
      { status: 500 }
    );
  }
}
