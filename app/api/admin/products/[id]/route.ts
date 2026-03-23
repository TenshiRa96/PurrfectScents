import { NextResponse } from "next/server";

import { hasAdminSession } from "@/core/admin-auth";
import { removeProductImageByRef } from "@/core/product-image-storage";
import {
  createServiceSupabaseClient,
  hasServiceSupabaseConfig
} from "@/core/supabase-server";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Sesiunea de admin a expirat." }, { status: 401 });
  }

  if (!hasServiceSupabaseConfig()) {
    return NextResponse.json(
      { error: "Lipsesc cheile server-side pentru Supabase." },
      { status: 503 }
    );
  }

  const { id } = await context.params;
  const supabase = createServiceSupabaseClient();
  const { data: existingProduct } = await supabase
    .from("products")
    .select("image_url")
    .eq("id", id)
    .maybeSingle();
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Produsul nu a putut fi sters din Supabase." },
      { status: 500 }
    );
  }

  await removeProductImageByRef(supabase, existingProduct?.image_url ?? null);

  return NextResponse.json({ success: true });
}
