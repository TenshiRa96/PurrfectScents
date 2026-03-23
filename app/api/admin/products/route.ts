import { NextResponse } from "next/server";

import { hasAdminSession } from "@/core/admin-auth";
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

  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("products")
    .upsert(toProductRow(product), { onConflict: "id" })
    .select("*")
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Produsul nu a putut fi salvat in Supabase." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    product: fromProductRow(data)
  });
}
