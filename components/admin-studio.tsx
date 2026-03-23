"use client";

import Image from "next/image";
import { useEffect, useEffectEvent, useMemo, useState, useTransition } from "react";

import {
  CATEGORY_LABELS,
  DELIVERY_METHODS,
  PAYMENT_METHODS,
  type Product,
  type ProductAccent,
  type ProductCategory
} from "@/core/catalog";
import {
  getCatalogFallbackImage,
  getProductImage,
  resolveProductImageSource
} from "@/core/product-images";
import { useStore } from "@/core/store";
import { formatCurrency, slugify } from "@/core/utils";

const ACCENT_OPTIONS: ProductAccent[] = [
  "lavender",
  "amber",
  "blush",
  "sage",
  "berry",
  "cloud"
];

type ProductForm = {
  id: string;
  name: string;
  englishName: string;
  category: ProductCategory;
  collection: string;
  shortDescription: string;
  scent: string;
  price: string;
  pricePrefix: "" | "de la";
  weight: string;
  duration: string;
  packaging: string;
  details: string;
  tags: string;
  accent: ProductAccent;
  featured: boolean;
  seasonal: boolean;
  madeToOrder: boolean;
  image: string;
};

type AdminOrder = {
  id: string;
  createdAt: string;
  status: string;
  customerName: string;
  phone: string;
  email: string | null;
  city: string | null;
  county: string | null;
  deliveryMethod: string;
  paymentMethod: string;
  subtotal: number;
  notes: string | null;
  items: Array<{ productName: string; quantity: number; unitPrice: number }>;
};

function emptyForm(): ProductForm {
  return {
    id: "",
    name: "",
    englishName: "",
    category: "candle",
    collection: "Lumanari parfumate",
    shortDescription: "",
    scent: "",
    price: "0",
    pricePrefix: "",
    weight: "",
    duration: "",
    packaging: "",
    details: "",
    tags: "",
    accent: "lavender",
    featured: false,
    seasonal: false,
    madeToOrder: false,
    image: ""
  };
}

function formFromProduct(product: Product): ProductForm {
  return {
    id: product.id,
    name: product.name,
    englishName: product.englishName ?? "",
    category: product.category,
    collection: product.collection,
    shortDescription: product.shortDescription,
    scent: product.scent,
    price: String(product.price),
    pricePrefix: product.pricePrefix ?? "",
    weight: product.weight ?? "",
    duration: product.duration ?? "",
    packaging: product.packaging ?? "",
    details: product.details.join("\n"),
    tags: product.tags.join(", "),
    accent: product.accent,
    featured: Boolean(product.featured),
    seasonal: Boolean(product.seasonal),
    madeToOrder: Boolean(product.madeToOrder),
    image: product.image ?? ""
  };
}

function normalizeProduct(form: ProductForm): Product {
  const slug = slugify(form.name);

  return {
    id: form.id || slug,
    slug,
    name: form.name,
    englishName: form.englishName || undefined,
    category: form.category,
    collection: form.collection,
    shortDescription: form.shortDescription,
    scent: form.scent,
    price: Number(form.price) || 0,
    pricePrefix: form.pricePrefix || undefined,
    weight: form.weight || undefined,
    duration: form.duration || undefined,
    packaging: form.packaging || undefined,
    details: form.details
      .split("\n")
      .map((item) => item.trim())
      .filter(Boolean),
    tags: form.tags
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean),
    accent: form.accent,
    featured: form.featured,
    seasonal: form.seasonal,
    madeToOrder: form.madeToOrder,
    image: form.image || null
  };
}

function formatOrderDate(value: string) {
  return new Intl.DateTimeFormat("ro-RO", {
    dateStyle: "medium",
    timeStyle: "short"
  }).format(new Date(value));
}

function labelForMethod(id: string, source: Array<{ id: string; name: string }>) {
  return source.find((entry) => entry.id === id)?.name ?? id;
}

export function AdminStudio() {
  const { deleteProduct, products, replaceProducts, upsertProduct } = useStore();
  const [passphrase, setPassphrase] = useState("");
  const [checkingAccess, setCheckingAccess] = useState(true);
  const [unlocked, setUnlocked] = useState(false);
  const [selectedId, setSelectedId] = useState("");
  const [form, setForm] = useState<ProductForm>(emptyForm());
  const [feedback, setFeedback] = useState("");
  const [recentOrders, setRecentOrders] = useState<AdminOrder[]>([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [isPending, startTransition] = useTransition();

  const selectedProduct = useMemo(
    () => products.find((product) => product.id === selectedId) ?? null,
    [products, selectedId]
  );
  const previewImage = form.image.trim()
    ? resolveProductImageSource(form.image)
    : selectedProduct
      ? getCatalogFallbackImage(selectedProduct.id) ?? getProductImage(selectedProduct)
      : null;

  const checkSession = useEffectEvent(async () => {
    try {
      const response = await fetch("/api/admin/session");
      const payload = (await response.json().catch(() => null)) as
        | { authenticated?: boolean }
        | null;
      const authenticated = Boolean(payload?.authenticated);

      setUnlocked(authenticated);

      if (authenticated) {
        await loadOrders();
      }
    } finally {
      setCheckingAccess(false);
    }
  });

  useEffect(() => {
    void checkSession();
  }, []);

  useEffect(() => {
    if (selectedProduct) {
      setForm(formFromProduct(selectedProduct));
      return;
    }

    setForm(emptyForm());
  }, [selectedProduct]);

  async function loadOrders() {
    setOrdersLoading(true);

    try {
      const response = await fetch("/api/admin/orders");
      const payload = (await response.json().catch(() => null)) as
        | { error?: string; orders?: AdminOrder[] }
        | null;

      if (response.status === 401) {
        setUnlocked(false);
        setRecentOrders([]);
        setFeedback("Sesiunea atelierului a expirat. Reintrodu parola.");
        return;
      }

      if (!response.ok || !payload?.orders) {
        throw new Error(payload?.error ?? "Comenzile nu au putut fi incarcate.");
      }

      setRecentOrders(payload.orders);
    } catch (loadError) {
      setFeedback(
        loadError instanceof Error ? loadError.message : "Comenzile nu au putut fi incarcate."
      );
    } finally {
      setOrdersLoading(false);
    }
  }

  function updateField<K extends keyof ProductForm>(key: K, value: ProductForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  async function unlockRequest() {
    const response = await fetch("/api/admin/session", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ passphrase })
    });
    const payload = (await response.json().catch(() => null)) as
      | { error?: string; authenticated?: boolean }
      | null;

    if (!response.ok || !payload?.authenticated) {
      throw new Error(payload?.error ?? "Atelierul nu a putut fi deblocat.");
    }

    setUnlocked(true);
    setFeedback("Atelier conectat la Supabase.");
    await loadOrders();
  }

  function unlock() {
    setFeedback("");
    startTransition(() => {
      void unlockRequest().catch((unlockError: unknown) => {
        setFeedback(
          unlockError instanceof Error
            ? unlockError.message
            : "Atelierul nu a putut fi deblocat."
        );
      });
    });
  }

  async function logoutRequest() {
    await fetch("/api/admin/session", {
      method: "DELETE"
    });

    setUnlocked(false);
    setRecentOrders([]);
    setPassphrase("");
    setFeedback("Sesiunea atelierului a fost inchisa.");
  }

  function logout() {
    startTransition(() => {
      void logoutRequest();
    });
  }

  async function submitProduct() {
    const product = normalizeProduct(form);
    const response = await fetch("/api/admin/products", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ product })
    });
    const payload = (await response.json().catch(() => null)) as
      | { error?: string; product?: Product }
      | null;

    if (!response.ok || !payload?.product) {
      throw new Error(payload?.error ?? "Produsul nu a putut fi salvat.");
    }

    upsertProduct(payload.product);
    setSelectedId(payload.product.id);
    setFeedback(`Produs salvat: ${payload.product.name}`);
  }

  function saveProduct() {
    setFeedback("");
    startTransition(() => {
      void submitProduct().catch((saveError: unknown) => {
        setFeedback(
          saveError instanceof Error ? saveError.message : "Produsul nu a putut fi salvat."
        );
      });
    });
  }

  function createNew() {
    setSelectedId("");
    setForm(emptyForm());
    setFeedback("Formular pregatit pentru un produs nou.");
  }

  function exportJson() {
    const blob = new Blob([JSON.stringify(products, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");

    anchor.href = url;
    anchor.download = "purrfect-scents-catalog.json";
    anchor.click();
    URL.revokeObjectURL(url);
    setFeedback("Catalog exportat.");
  }

  async function syncCatalog(nextProducts: Product[], successMessage: string) {
    const response = await fetch("/api/admin/catalog", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({ products: nextProducts })
    });
    const payload = (await response.json().catch(() => null)) as
      | { error?: string; products?: Product[] }
      | null;

    if (!response.ok || !payload?.products) {
      throw new Error(payload?.error ?? "Catalogul nu a putut fi sincronizat.");
    }

    replaceProducts(payload.products);
    setSelectedId("");
    setForm(emptyForm());
    setFeedback(successMessage);
  }

  function importFromFile(file: File | null) {
    if (!file) {
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result)) as Product[];

        startTransition(() => {
          void syncCatalog(parsed, "Catalog importat cu succes.").catch(
            (syncError: unknown) => {
              setFeedback(
                syncError instanceof Error
                  ? syncError.message
                  : "Catalogul nu a putut fi sincronizat."
              );
            }
          );
        });
      } catch {
        setFeedback("Fisierul JSON nu a putut fi citit.");
      }
    };

    reader.readAsText(file);
  }

  function importImage(file: File | null) {
    if (!file) {
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      updateField("image", String(reader.result));
    };
    reader.readAsDataURL(file);
  }

  function clearCustomImage() {
    updateField("image", "");
    setFeedback("Imaginea proprie a fost eliminata. Dupa salvare ramane activa imaginea fallback.");
  }

  async function removeSelectedProductRequest() {
    if (!selectedProduct) {
      return;
    }

    const response = await fetch(`/api/admin/products/${selectedProduct.id}`, {
      method: "DELETE"
    });
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;

    if (!response.ok) {
      throw new Error(payload?.error ?? "Produsul nu a putut fi sters.");
    }

    deleteProduct(selectedProduct.id);
    setSelectedId("");
    setForm(emptyForm());
    setFeedback(`Produs sters: ${selectedProduct.name}`);
  }

  function removeSelectedProduct() {
    startTransition(() => {
      void removeSelectedProductRequest().catch((removeError: unknown) => {
        setFeedback(
          removeError instanceof Error ? removeError.message : "Produsul nu a putut fi sters."
        );
      });
    });
  }

  if (checkingAccess) {
    return (
      <div className="section-shell py-10">
        <div className="glass-panel mx-auto max-w-2xl rounded-[36px] p-8 text-center sm:p-10">
          <p className="eyebrow text-[var(--mauve-deep)]">Atelier administrare</p>
          <h1 className="mt-5 text-5xl font-semibold">Pregatim conexiunea cu Supabase.</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[rgba(45,35,34,0.74)]">
            Verific sesiunea securizata a atelierului si datele existente din baza de date.
          </p>
        </div>
      </div>
    );
  }

  if (!unlocked) {
    return (
      <div className="section-shell py-10">
        <div className="glass-panel mx-auto max-w-2xl rounded-[36px] p-8 text-center sm:p-10">
          <p className="eyebrow text-[var(--mauve-deep)]">Atelier administrare</p>
          <h1 className="mt-5 text-5xl font-semibold">Backdoor protejat, conectat la Supabase.</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[rgba(45,35,34,0.74)]">
            Parola este validata server-side, iar modificarile de catalog si comenzile merg direct
            in baza de date, fara expunere in navigatia publica a site-ului.
          </p>

          <div className="mx-auto mt-8 max-w-md space-y-3">
            <input
              type="password"
              value={passphrase}
              onChange={(event) => setPassphrase(event.target.value)}
              className="w-full rounded-[24px] border border-[var(--line)] bg-white px-4 py-3 text-center outline-none"
              placeholder="Introdu parola atelierului"
            />
            <button type="button" onClick={unlock} className="button-primary w-full">
              {isPending ? "Se verifica..." : "Deblocheaza atelierul"}
            </button>
          </div>

          <p className="mt-4 text-xs leading-6 text-[rgba(45,35,34,0.62)]">
            Configureaza parola finala prin variabila de mediu <strong>ADMIN_PASSPHRASE</strong>.
          </p>
          {feedback ? <p className="mt-4 text-sm text-[var(--berry)]">{feedback}</p> : null}
        </div>
      </div>
    );
  }

  return (
    <div className="section-shell py-8 sm:py-12">
      <div className="grid gap-6 xl:grid-cols-[0.86fr_1.14fr]">
        <aside className="space-y-6">
          <div className="glass-panel rounded-[34px] p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="eyebrow text-[var(--mauve-deep)]">Atelier live</p>
                <h2 className="mt-4 text-4xl font-semibold">Catalogul actual</h2>
              </div>
              <div className="flex flex-wrap gap-3">
                <button type="button" onClick={createNew} className="button-primary">
                  Produs nou
                </button>
                <button type="button" onClick={logout} className="button-secondary">
                  Inchide sesiunea
                </button>
              </div>
            </div>

            <div className="mt-4 rounded-[24px] border border-[var(--line)] bg-white/72 p-4 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
              Catalogul afisat in shop este sincronizat cu Supabase, iar imaginile lipsa sunt
              completate automat din catalogul vizual al brandului.
            </div>

            <div className="mt-6 space-y-3">
              {products.map((product) => (
                <button
                  type="button"
                  key={product.id}
                  onClick={() => setSelectedId(product.id)}
                  className={`w-full rounded-[26px] border p-4 text-left ${
                    selectedId === product.id
                      ? "border-[rgba(106,80,104,0.32)] bg-[rgba(173,142,171,0.08)]"
                      : "border-[var(--line)] bg-white/82"
                  }`}
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--mauve-deep)]">
                        {product.collection}
                      </p>
                      <p className="mt-2 text-2xl font-semibold">{product.name}</p>
                      <p className="mt-1 text-sm text-[rgba(45,35,34,0.72)]">{product.scent}</p>
                    </div>
                    <span className="text-sm font-semibold text-[var(--mauve-deep)]">
                      {product.pricePrefix ? `${product.pricePrefix} ` : ""}
                      {formatCurrency(product.price)}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="soft-panel rounded-[34px] p-6">
            <h3 className="text-3xl font-semibold">Unelte rapide</h3>
            <div className="mt-5 grid gap-3">
              <button type="button" onClick={exportJson} className="button-secondary justify-center">
                Exporta JSON
              </button>
              <label className="button-secondary cursor-pointer justify-center">
                Importa JSON
                <input
                  type="file"
                  accept="application/json"
                  className="hidden"
                  onChange={(event) => importFromFile(event.target.files?.[0] ?? null)}
                />
              </label>
            </div>
            <p className="mt-4 text-xs leading-6 text-[rgba(45,35,34,0.62)]">
              Daca un produs nu are imagine proprie, shop-ul foloseste automat fotografia lui din
              catalog. Pentru productie, pasul urmator recomandat ramane mutarea upload-urilor in
              Supabase Storage.
            </p>
          </div>

          <div className="glass-panel rounded-[34px] p-6">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="eyebrow text-[var(--mauve-deep)]">Comenzi recente</p>
                <h3 className="mt-4 text-3xl font-semibold">Ultimele cereri salvate</h3>
              </div>
              {ordersLoading ? <span className="text-sm text-[rgba(45,35,34,0.58)]">Se incarca...</span> : null}
            </div>

            <div className="mt-5 space-y-3">
              {recentOrders.length ? (
                recentOrders.map((order) => (
                  <article key={order.id} className="rounded-[26px] border border-[var(--line)] bg-white/82 p-4">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--mauve-deep)]">
                          {order.id}
                        </p>
                        <h4 className="mt-2 text-2xl font-semibold">{order.customerName}</h4>
                        <p className="mt-1 text-sm text-[rgba(45,35,34,0.72)]">
                          {formatOrderDate(order.createdAt)}
                        </p>
                      </div>
                      <span className="text-sm font-semibold text-[var(--mauve-deep)]">
                        {formatCurrency(order.subtotal)}
                      </span>
                    </div>
                    <p className="mt-3 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
                      {order.phone}
                      {order.email ? ` • ${order.email}` : ""}
                    </p>
                    <p className="text-xs uppercase tracking-[0.18em] text-[rgba(45,35,34,0.56)]">
                      {labelForMethod(order.deliveryMethod, DELIVERY_METHODS)} •{" "}
                      {labelForMethod(order.paymentMethod, PAYMENT_METHODS)}
                    </p>
                    <ul className="mt-3 space-y-1 text-sm text-[rgba(45,35,34,0.72)]">
                      {order.items.map((item) => (
                        <li key={`${order.id}-${item.productName}`}>
                          {item.productName} x{item.quantity}
                        </li>
                      ))}
                    </ul>
                    {order.notes ? (
                      <p className="mt-3 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
                        Notite: {order.notes}
                      </p>
                    ) : null}
                  </article>
                ))
              ) : (
                <div className="rounded-[26px] border border-[var(--line)] bg-white/82 p-4 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
                  Inca nu exista comenzi salvate sau accesibile pentru aceasta sesiune.
                </div>
              )}
            </div>
          </div>
        </aside>

        <section className="glass-panel rounded-[34px] p-6 sm:p-8">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="eyebrow text-[var(--mauve-deep)]">Editor produs</p>
              <h1 className="mt-5 text-5xl font-semibold">
                {selectedProduct ? `Editezi ${selectedProduct.name}` : "Creezi un produs nou"}
              </h1>
            </div>
            {selectedProduct ? (
              <button
                type="button"
                onClick={removeSelectedProduct}
                className="button-secondary"
              >
                Sterge produsul
              </button>
            ) : null}
          </div>

          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            <label className="space-y-2">
              <span className="text-sm font-semibold">Nume</span>
              <input
                value={form.name}
                onChange={(event) => updateField("name", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold">Nume alternativ / inspiratie</span>
              <input
                value={form.englishName}
                onChange={(event) => updateField("englishName", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold">Categorie</span>
              <select
                value={form.category}
                onChange={(event) => updateField("category", event.target.value as ProductCategory)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              >
                {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((category) => (
                  <option key={category} value={category}>
                    {CATEGORY_LABELS[category]}
                  </option>
                ))}
              </select>
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold">Colectie</span>
              <input
                value={form.collection}
                onChange={(event) => updateField("collection", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold">Parfum</span>
              <input
                value={form.scent}
                onChange={(event) => updateField("scent", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <div className="grid gap-4 sm:grid-cols-[1fr_0.7fr]">
              <label className="space-y-2">
                <span className="text-sm font-semibold">Pret</span>
                <input
                  value={form.price}
                  onChange={(event) => updateField("price", event.target.value)}
                  className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                />
              </label>
              <label className="space-y-2">
                <span className="text-sm font-semibold">Prefix</span>
                <select
                  value={form.pricePrefix}
                  onChange={(event) => updateField("pricePrefix", event.target.value as "" | "de la")}
                  className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                >
                  <option value="">Pret fix</option>
                  <option value="de la">de la</option>
                </select>
              </label>
            </div>
            <label className="space-y-2">
              <span className="text-sm font-semibold">Greutate</span>
              <input
                value={form.weight}
                onChange={(event) => updateField("weight", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold">Durata / timp ardere</span>
              <input
                value={form.duration}
                onChange={(event) => updateField("duration", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2 sm:col-span-2">
              <span className="text-sm font-semibold">Descriere scurta</span>
              <textarea
                rows={3}
                value={form.shortDescription}
                onChange={(event) => updateField("shortDescription", event.target.value)}
                className="w-full rounded-[24px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2 sm:col-span-2">
              <span className="text-sm font-semibold">Ambalare</span>
              <input
                value={form.packaging}
                onChange={(event) => updateField("packaging", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2 sm:col-span-2">
              <span className="text-sm font-semibold">Detalii (un rand per beneficiu)</span>
              <textarea
                rows={4}
                value={form.details}
                onChange={(event) => updateField("details", event.target.value)}
                className="w-full rounded-[24px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2 sm:col-span-2">
              <span className="text-sm font-semibold">Tag-uri (separate prin virgula)</span>
              <input
                value={form.tags}
                onChange={(event) => updateField("tags", event.target.value)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              />
            </label>
            <label className="space-y-2">
              <span className="text-sm font-semibold">Accent vizual</span>
              <select
                value={form.accent}
                onChange={(event) => updateField("accent", event.target.value as ProductAccent)}
                className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
              >
                {ACCENT_OPTIONS.map((accent) => (
                  <option key={accent} value={accent}>
                    {accent}
                  </option>
                ))}
              </select>
            </label>
            <div className="space-y-2">
              <span className="text-sm font-semibold">Imagine produs</span>
              <div className="flex flex-wrap gap-3">
                <label className="button-secondary flex cursor-pointer justify-center">
                  Incarca imagine
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(event) => importImage(event.target.files?.[0] ?? null)}
                  />
                </label>
                <button type="button" onClick={clearCustomImage} className="button-secondary">
                  Revino la fallback
                </button>
              </div>
              <p className="text-xs leading-6 text-[rgba(45,35,34,0.62)]">
                Fisierele noi se urca in Supabase Storage. Daca lasi campul gol, storefront-ul va
                folosi fotografia extrasa din catalog, atunci cand exista una pentru produsul
                selectat.
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {[
              { key: "featured", label: "Featured" },
              { key: "seasonal", label: "Sezonier" },
              { key: "madeToOrder", label: "Made to order" }
            ].map((entry) => (
              <label
                key={entry.key}
                className="inline-flex items-center gap-2 rounded-full border border-[var(--line)] bg-white px-4 py-3 text-sm font-semibold"
              >
                <input
                  type="checkbox"
                  checked={Boolean(form[entry.key as keyof ProductForm])}
                  onChange={(event) =>
                    updateField(entry.key as keyof ProductForm, event.target.checked as never)
                  }
                />
                {entry.label}
              </label>
            ))}
          </div>

          {previewImage ? (
            <div className="mt-6 overflow-hidden rounded-[28px] border border-[var(--line)] bg-white p-3">
              <div className="relative h-72 overflow-hidden rounded-[20px]">
                <Image
                  src={previewImage}
                  alt={form.name || "Preview"}
                  fill
                  unoptimized
                  className="object-cover"
                />
              </div>
            </div>
          ) : null}

          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" onClick={saveProduct} className="button-primary">
              {isPending ? "Se salveaza..." : "Salveaza produsul"}
            </button>
            <button type="button" onClick={createNew} className="button-secondary">
              Goleste formularul
            </button>
          </div>

          <div className="soft-panel mt-8 rounded-[28px] p-5">
            <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--mauve-deep)]">
              Nota tehnica
            </p>
            <p className="mt-3 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
              Schema din Supabase este pregatita pentru produse, comenzi si viitoare conturi de
              client prin tabelul <strong>profiles</strong> si coloana optionala <strong>user_id</strong> din comenzi.
            </p>
            {feedback ? (
              <p className="mt-3 text-sm font-semibold text-[var(--berry)]">{feedback}</p>
            ) : null}
          </div>
        </section>
      </div>
    </div>
  );
}
