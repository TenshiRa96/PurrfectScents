import { NextResponse } from "next/server";

import { hasAdminSession } from "@/core/admin-auth";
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
  const { error } = await supabase.from("products").delete().eq("id", id);

  if (error) {
    return NextResponse.json(
      { error: "Produsul nu a putut fi sters din Supabase." },
      { status: 500 }
    );
  }

  return NextResponse.json({ success: true });
}
