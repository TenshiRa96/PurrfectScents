"use client";

import Link from "next/link";
import { useMemo, useState, useTransition, type FormEvent } from "react";

import { CONTACT, DELIVERY_METHODS, PAYMENT_METHODS, type Product } from "@/core/catalog";
import { buildOrderMessage, type OrderSummary } from "@/core/order-helpers";
import { useStore } from "@/core/store";
import { formatCurrency, makePhoneLink } from "@/core/utils";

export function CheckoutPage() {
  const {
    cart,
    cartCount,
    clearCart,
    customerDraft,
    productById,
    subtotal,
    updateCustomerDraft
  } = useStore();
  const [result, setResult] = useState<OrderSummary | null>(null);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [isPending, startTransition] = useTransition();
  type DetailedCartItem = { product: Product; productId: string; quantity: number };

  const detailedCart = useMemo(
    () =>
      cart
        .map((item) => {
          const product = productById.get(item.productId);
          if (!product) {
            return null;
          }

          return { ...item, product };
        })
        .filter(Boolean) as DetailedCartItem[],
    [cart, productById]
  );

  async function copySummary() {
    if (!result) {
      return;
    }

    await navigator.clipboard.writeText(buildOrderMessage(result));
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  }

  async function submitOrder() {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        customer: customerDraft,
        items: cart
      })
    });
    const payload = (await response.json().catch(() => null)) as
      | { error?: string; order?: OrderSummary }
      | null;

    if (!response.ok || !payload?.order) {
      throw new Error(payload?.error ?? "Comanda nu a putut fi salvata in atelier.");
    }

    clearCart();
    setResult(payload.order);
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    startTransition(() => {
      void submitOrder().catch((submissionError: unknown) => {
        setError(
          submissionError instanceof Error
            ? submissionError.message
            : "Comanda nu a putut fi salvata in atelier."
        );
      });
    });
  }

  if (!cartCount && !result) {
    return (
      <div className="section-shell py-12">
        <div className="glass-panel animate-fade-up rounded-[36px] p-8 text-center sm:p-10">
          <p className="eyebrow text-[var(--mauve-deep)]">Checkout</p>
          <h1 className="mt-5 text-5xl font-semibold">Cosul este gol momentan.</h1>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-7 text-[rgba(45,35,34,0.74)]">
            Alege mai intai cateva produse din catalog si revino aici. Datele de livrare salvate
            local vor fi pastrate pentru urmatoarea finalizare.
          </p>
          <Link href="/" className="button-primary mt-8">
            Inapoi la catalog
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="section-shell py-8 sm:py-12">
      <div className="grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="glass-panel animate-fade-up rounded-[36px] p-6 sm:p-8">
          <p className="eyebrow text-[var(--mauve-deep)]">Finalizare fara cont</p>
          <h1 className="mt-5 text-5xl font-semibold">Comanda rapida, salvata direct in atelier.</h1>
          <p className="mt-4 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
            Completezi o singura data, iar la comenzile urmatoare formularul vine deja pregatit.
            Produsele si comanda confirmata sunt salvate in Supabase.
          </p>

          {result ? (
            <div className="mt-8 space-y-4">
              <div className="soft-panel hover-card animate-fade-up rounded-[30px] p-6 [animation-delay:120ms]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--mauve-deep)]">
                  Comanda creata
                </p>
                <h2 className="mt-2 text-4xl font-semibold">{result.id}</h2>
                <p className="mt-3 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
                  Comanda a fost salvata in baza de date. Poti copia rezumatul pentru confirmare
                  rapida sau poti continua conversatia direct prin telefon ori Facebook.
                </p>
                <div className="mt-5 flex flex-wrap gap-3">
                  <button type="button" onClick={copySummary} className="button-primary">
                    {copied ? "Copiat" : "Copiaza rezumatul"}
                  </button>
                  <a href={makePhoneLink(CONTACT.phone)} className="button-secondary">
                    Suna la {CONTACT.phone}
                  </a>
                  <a
                    href={CONTACT.facebook}
                    target="_blank"
                    rel="noreferrer"
                    className="button-secondary"
                  >
                    Deschide Facebook
                  </a>
                </div>
              </div>

              <div className="soft-panel hover-card animate-fade-up rounded-[30px] p-6 [animation-delay:180ms]">
                <pre className="whitespace-pre-wrap text-sm leading-7 text-[rgba(45,35,34,0.76)]">
                  {buildOrderMessage(result)}
                </pre>
              </div>
            </div>
          ) : (
            <form className="mt-8 space-y-6" onSubmit={handleSubmit}>
              <div className="grid gap-4 sm:grid-cols-2">
                <label className="space-y-2">
                  <span className="text-sm font-semibold">Nume complet</span>
                  <input
                    required
                    value={customerDraft.fullName}
                    onChange={(event) => updateCustomerDraft({ fullName: event.target.value })}
                    className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-semibold">Telefon</span>
                  <input
                    required
                    value={customerDraft.phone}
                    onChange={(event) => updateCustomerDraft({ phone: event.target.value })}
                    className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-semibold">Email</span>
                  <input
                    type="email"
                    value={customerDraft.email}
                    onChange={(event) => updateCustomerDraft({ email: event.target.value })}
                    className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-semibold">Judet</span>
                  <input
                    value={customerDraft.county}
                    onChange={(event) => updateCustomerDraft({ county: event.target.value })}
                    className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                  />
                </label>
                <label className="space-y-2">
                  <span className="text-sm font-semibold">Oras</span>
                  <input
                    value={customerDraft.city}
                    onChange={(event) => updateCustomerDraft({ city: event.target.value })}
                    className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                  />
                </label>
                <label className="space-y-2 sm:col-span-2">
                  <span className="text-sm font-semibold">Adresa</span>
                  <input
                    value={customerDraft.address}
                    onChange={(event) => updateCustomerDraft({ address: event.target.value })}
                    className="w-full rounded-[22px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                  />
                </label>
              </div>

              <div className="space-y-3">
                <h2 className="text-3xl font-semibold">Livrare</h2>
                <div className="grid gap-3">
                  {DELIVERY_METHODS.map((method, index) => (
                    <label
                      key={method.id}
                      className={`choice-card animate-fade-up cursor-pointer rounded-[26px] border p-4 ${
                        customerDraft.deliveryMethod === method.id
                          ? "border-[rgba(106,80,104,0.34)] bg-[rgba(173,142,171,0.1)]"
                          : "border-[var(--line)] bg-white/82"
                      }`}
                      style={{ animationDelay: `${120 + index * 70}ms` }}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="deliveryMethod"
                          checked={customerDraft.deliveryMethod === method.id}
                          onChange={() => updateCustomerDraft({ deliveryMethod: method.id })}
                        />
                        <div>
                          <p className="text-lg font-semibold">{method.name}</p>
                          <p className="mt-1 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
                            {method.summary}
                          </p>
                          <p className="mt-1 text-xs font-semibold uppercase tracking-[0.22em] text-[var(--mauve-deep)]">
                            {method.feeLabel}
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <h2 className="text-3xl font-semibold">Plata</h2>
                <div className="grid gap-3">
                  {PAYMENT_METHODS.map((method, index) => (
                    <label
                      key={method.id}
                      className={`choice-card animate-fade-up cursor-pointer rounded-[26px] border p-4 ${
                        customerDraft.paymentMethod === method.id
                          ? "border-[rgba(106,80,104,0.34)] bg-[rgba(173,142,171,0.1)]"
                          : "border-[var(--line)] bg-white/82"
                      }`}
                      style={{ animationDelay: `${120 + index * 70}ms` }}
                    >
                      <div className="flex items-start gap-3">
                        <input
                          type="radio"
                          name="paymentMethod"
                          checked={customerDraft.paymentMethod === method.id}
                          onChange={() => updateCustomerDraft({ paymentMethod: method.id })}
                        />
                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="text-lg font-semibold">{method.name}</p>
                            <span
                              className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.18em] ${
                                method.availability === "available"
                                  ? "bg-[rgba(142,165,141,0.16)] text-[var(--sage)]"
                                  : "bg-[rgba(203,139,63,0.16)] text-[var(--amber)]"
                              }`}
                            >
                              {method.availability === "available" ? "Disponibil" : "In integrare"}
                            </span>
                          </div>
                          <p className="mt-1 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
                            {method.summary}
                          </p>
                        </div>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              <label className="block space-y-2">
                <span className="text-sm font-semibold">Notite pentru atelier</span>
                <textarea
                  rows={4}
                  value={customerDraft.notes}
                  onChange={(event) => updateCustomerDraft({ notes: event.target.value })}
                  className="w-full rounded-[24px] border border-[var(--line)] bg-white px-4 py-3 outline-none"
                  placeholder="Ex: culori preferate pentru marturii, mesaj pentru cadou, interval de livrare"
                />
              </label>

              {error ? (
                <p className="rounded-[22px] border border-[rgba(177,93,103,0.2)] bg-[rgba(177,93,103,0.08)] px-4 py-3 text-sm text-[var(--berry)]">
                  {error}
                </p>
              ) : null}

              <button type="submit" className="button-primary">
                {isPending ? "Se salveaza..." : "Trimite comanda"}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-6">
          <div className="glass-panel animate-fade-up rounded-[36px] p-6 sm:p-8 [animation-delay:90ms]">
            <p className="eyebrow text-[var(--mauve-deep)]">Rezumat</p>
            <h2 className="mt-5 text-4xl font-semibold">Cosul curent</h2>
            <div className="mt-6 space-y-3">
              {detailedCart.map((item, index) =>
                item ? (
                  <article
                    key={item.productId}
                    className="choice-card animate-fade-up rounded-[24px] border border-[var(--line)] bg-white/84 p-4"
                    style={{ animationDelay: `${120 + index * 60}ms` }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <p className="text-sm font-semibold">{item.product.name}</p>
                        <p className="mt-1 text-xs uppercase tracking-[0.18em] text-[rgba(45,35,34,0.56)]">
                          {item.product.scent}
                        </p>
                      </div>
                      <span className="text-sm font-semibold">
                        {formatCurrency(item.product.price * item.quantity)}
                      </span>
                    </div>
                    <p className="mt-3 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--mauve-deep)]">
                      Cantitate: {item.quantity}
                    </p>
                  </article>
                ) : null
              )}
            </div>

            <div className="mt-6 flex items-center justify-between border-t border-[var(--line)] pt-4">
              <span className="text-sm text-[rgba(45,35,34,0.7)]">Subtotal estimat</span>
              <span className="text-2xl font-semibold text-[var(--mauve-deep)]">
                {formatCurrency(subtotal)}
              </span>
            </div>
            <p className="mt-2 text-xs leading-6 text-[rgba(45,35,34,0.62)]">
              Transportul si plata live se confirma dupa verificarea metodei alese si a localitatii.
            </p>
          </div>

          <div className="soft-panel hover-card animate-fade-up rounded-[36px] p-6 sm:p-8 [animation-delay:160ms]">
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--mauve-deep)]">
              Asistenta directa
            </p>
            <h2 className="mt-3 text-3xl font-semibold">Preferi contact uman?</h2>
            <p className="mt-3 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
              Purrfect Scents lucreaza excelent si cu comenzi manuale. Poti suna direct sau poti
              deschide pagina de Facebook pentru confirmarea detaliilor.
            </p>
            <div className="mt-5 flex flex-wrap gap-3">
              <a href={makePhoneLink(CONTACT.phone)} className="button-primary">
                {CONTACT.phone}
              </a>
              <a
                href={CONTACT.facebook}
                target="_blank"
                rel="noreferrer"
                className="button-secondary"
              >
                Facebook
              </a>
            </div>
            <Link href="/" className="button-secondary mt-5">
              Inapoi la catalog
            </Link>
          </div>
        </aside>
      </div>
    </div>
  );
}
