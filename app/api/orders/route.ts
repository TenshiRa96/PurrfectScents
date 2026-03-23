import { NextResponse } from "next/server";

import { type Product } from "@/core/catalog";
import {
  buildOrderMessage,
  coerceCartItems,
  coerceCustomerDraft,
  type OrderSummary
} from "@/core/order-helpers";
import { DEFAULT_PRODUCT_LOOKUP, fromProductRow } from "@/core/product-helpers";
import {
  createServiceSupabaseClient,
  hasServiceSupabaseConfig
} from "@/core/supabase-server";
import { orderReference } from "@/core/utils";

function productMapFromRows(rows: Array<Record<string, unknown>>) {
  return new Map(
    rows.map((row) => {
      const product = fromProductRow(row as never);
      return [product.id, product];
    })
  );
}

export async function POST(request: Request) {
  if (!hasServiceSupabaseConfig()) {
    return NextResponse.json(
      { error: "Lipsesc cheile server-side pentru Supabase." },
      { status: 503 }
    );
  }

  const body = (await request.json().catch(() => null)) as
    | { customer?: unknown; items?: unknown }
    | null;
  const customer = coerceCustomerDraft(body?.customer);
  const cartItems = coerceCartItems(body?.items);

  if (!customer || !cartItems.length) {
    return NextResponse.json(
      { error: "Datele comenzii sunt incomplete." },
      { status: 400 }
    );
  }

  const supabase = createServiceSupabaseClient();
  const requestedIds = [...new Set(cartItems.map((item) => item.productId))];
  const { data: productRows, error: productError } = await supabase
    .from("products")
    .select("*")
    .in("id", requestedIds)
    .eq("is_active", true);

  if (productError) {
    return NextResponse.json(
      { error: "Produsele nu au putut fi validate in Supabase." },
      { status: 500 }
    );
  }

  const remoteProducts = productMapFromRows(productRows ?? []);
  const detailedItems = cartItems
    .map((item) => {
      const product = (remoteProducts.get(item.productId) ??
        DEFAULT_PRODUCT_LOOKUP.get(item.productId)) as Product | undefined;

      if (!product) {
        return null;
      }

      return {
        productId: item.productId,
        quantity: item.quantity,
        product
      };
    })
    .filter(Boolean) as OrderSummary["items"];

  if (detailedItems.length !== cartItems.length) {
    return NextResponse.json(
      { error: "Un produs din cos nu mai este disponibil." },
      { status: 400 }
    );
  }

  const subtotal = detailedItems.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const orderNumber = orderReference();
  const orderPreview = {
    id: orderNumber,
    createdAt: new Date().toISOString(),
    status: "new",
    items: detailedItems,
    subtotal,
    customer
  } satisfies OrderSummary;
  const { data: insertedOrder, error: orderError } = await supabase
    .from("orders")
    .insert({
      order_number: orderNumber,
      status: "new",
      customer_name: customer.fullName,
      phone: customer.phone,
      email: customer.email || null,
      county: customer.county || null,
      city: customer.city || null,
      address: customer.address || null,
      delivery_method: customer.deliveryMethod,
      payment_method: customer.paymentMethod,
      notes: customer.notes || null,
      subtotal,
      currency: "RON",
      source: "guest-checkout",
      metadata: {
        orderMessage: buildOrderMessage(orderPreview)
      }
    })
    .select("id, created_at")
    .single();

  if (orderError || !insertedOrder) {
    return NextResponse.json(
      { error: "Comanda nu a putut fi salvata in Supabase." },
      { status: 500 }
    );
  }

  const { error: itemError } = await supabase.from("order_items").insert(
    detailedItems.map((item) => ({
      order_id: insertedOrder.id,
      product_id: remoteProducts.has(item.productId) ? item.productId : null,
      product_name: item.product.name,
      product_collection: item.product.collection,
      unit_price: item.product.price,
      quantity: item.quantity,
      line_total: item.product.price * item.quantity,
      product_snapshot: item.product
    }))
  );

  if (itemError) {
    await supabase.from("orders").delete().eq("id", insertedOrder.id);

    return NextResponse.json(
      { error: "Comanda a fost creata partial si a fost anulata automat." },
      { status: 500 }
    );
  }

  return NextResponse.json(
    {
      order: {
        ...orderPreview,
        createdAt: insertedOrder.created_at
      } satisfies OrderSummary
    },
    { status: 201 }
  );
}
