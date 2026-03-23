import { NextResponse } from "next/server";

import { hasAdminSession } from "@/core/admin-auth";
import {
  createServiceSupabaseClient,
  hasServiceSupabaseConfig
} from "@/core/supabase-server";

export async function GET() {
  if (!(await hasAdminSession())) {
    return NextResponse.json({ error: "Sesiunea de admin a expirat." }, { status: 401 });
  }

  if (!hasServiceSupabaseConfig()) {
    return NextResponse.json(
      { error: "Lipsesc cheile server-side pentru Supabase." },
      { status: 503 }
    );
  }

  const supabase = createServiceSupabaseClient();
  const { data, error } = await supabase
    .from("orders")
    .select(
      "order_number, created_at, status, customer_name, phone, email, city, county, delivery_method, payment_method, subtotal, notes, order_items(product_name, quantity, unit_price)"
    )
    .order("created_at", { ascending: false })
    .limit(12);

  if (error) {
    return NextResponse.json(
      { error: "Comenzile nu au putut fi citite din Supabase." },
      { status: 500 }
    );
  }

  return NextResponse.json({
    orders: (data ?? []).map((order) => ({
      id: order.order_number,
      createdAt: order.created_at,
      status: order.status,
      customerName: order.customer_name,
      phone: order.phone,
      email: order.email,
      city: order.city,
      county: order.county,
      deliveryMethod: order.delivery_method,
      paymentMethod: order.payment_method,
      subtotal: Number(order.subtotal) || 0,
      notes: order.notes,
      items: (order.order_items ?? []).map((item) => ({
        productName: item.product_name,
        quantity: item.quantity,
        unitPrice: Number(item.unit_price) || 0
      }))
    }))
  });
}
