import { CONTACT, DELIVERY_METHODS, PAYMENT_METHODS, type Product } from "@/core/catalog";

export type CartItem = {
  productId: string;
  quantity: number;
};

export type CustomerDraft = {
  fullName: string;
  phone: string;
  email: string;
  county: string;
  city: string;
  address: string;
  deliveryMethod: string;
  paymentMethod: string;
  notes: string;
};

export type OrderSummary = {
  id: string;
  createdAt: string;
  status: string;
  items: Array<CartItem & { product: Product }>;
  subtotal: number;
  customer: CustomerDraft;
};

export const DEFAULT_CUSTOMER_DRAFT: CustomerDraft = {
  fullName: "",
  phone: "",
  email: "",
  county: "",
  city: "",
  address: "",
  deliveryMethod: DELIVERY_METHODS[0].id,
  paymentMethod: PAYMENT_METHODS[0].id,
  notes: ""
};

function readString(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readOptionalString(value: unknown) {
  const normalized = readString(value);
  return normalized || "";
}

export function coerceCartItems(value: unknown): CartItem[] {
  if (!Array.isArray(value)) {
    return [];
  }

  return value
    .map((entry) => {
      if (!entry || typeof entry !== "object") {
        return null;
      }

      const record = entry as Record<string, unknown>;
      const productId = readString(record.productId);
      const quantity = Number(record.quantity);

      if (!productId || !Number.isFinite(quantity) || quantity <= 0) {
        return null;
      }

      return {
        productId,
        quantity: Math.round(quantity)
      };
    })
    .filter(Boolean) as CartItem[];
}

export function coerceCustomerDraft(value: unknown): CustomerDraft | null {
  if (!value || typeof value !== "object") {
    return null;
  }

  const record = value as Record<string, unknown>;
  const fullName = readString(record.fullName);
  const phone = readString(record.phone);
  const deliveryMethod = readString(record.deliveryMethod);
  const paymentMethod = readString(record.paymentMethod);

  if (!fullName || !phone) {
    return null;
  }

  return {
    fullName,
    phone,
    email: readOptionalString(record.email),
    county: readOptionalString(record.county),
    city: readOptionalString(record.city),
    address: readOptionalString(record.address),
    deliveryMethod:
      DELIVERY_METHODS.find((entry) => entry.id === deliveryMethod)?.id ?? DELIVERY_METHODS[0].id,
    paymentMethod:
      PAYMENT_METHODS.find((entry) => entry.id === paymentMethod)?.id ?? PAYMENT_METHODS[0].id,
    notes: readOptionalString(record.notes)
  };
}

export function buildOrderMessage(order: OrderSummary) {
  const delivery = DELIVERY_METHODS.find((entry) => entry.id === order.customer.deliveryMethod);
  const payment = PAYMENT_METHODS.find((entry) => entry.id === order.customer.paymentMethod);

  const lines = [
    `Comanda ${order.id}`,
    "",
    `Client: ${order.customer.fullName}`,
    `Telefon: ${order.customer.phone}`,
    order.customer.email ? `Email: ${order.customer.email}` : "",
    `Livrare: ${delivery?.name ?? order.customer.deliveryMethod}`,
    `Plata: ${payment?.name ?? order.customer.paymentMethod}`,
    order.customer.city || order.customer.county
      ? `Localitate: ${[order.customer.city, order.customer.county].filter(Boolean).join(", ")}`
      : "",
    order.customer.address ? `Adresa: ${order.customer.address}` : "",
    "",
    "Produse:"
  ].filter(Boolean);

  order.items.forEach((item) => {
    lines.push(`- ${item.product.name} x${item.quantity}`);
  });

  lines.push("", `Subtotal estimat: ${order.subtotal.toFixed(2)} RON`);

  if (order.customer.notes) {
    lines.push("", `Notite: ${order.customer.notes}`);
  }

  lines.push("", `Facebook: ${CONTACT.facebook}`);

  return lines.join("\n");
}
