"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useMemo, useState, type ReactNode } from "react";

import { BRAND_FACTS, CONTACT, type Product } from "@/core/catalog";
import { useStore } from "@/core/store";
import { formatCurrency, makePhoneLink } from "@/core/utils";

function BagIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 24 24" fill="none">
      <path
        d="M7 8V6.75A5 5 0 0 1 12 1.75a5 5 0 0 1 5 5V8"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <path
        d="M5.25 8.75h13.5L17.9 20.4a2 2 0 0 1-2 1.85H8.1a2 2 0 0 1-2-1.85L5.25 8.75Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function HeartIcon({ filled }: { filled?: boolean }) {
  return (
    <svg
      aria-hidden="true"
      className="h-4 w-4"
      viewBox="0 0 24 24"
      fill={filled ? "currentColor" : "none"}
    >
      <path
        d="M12 20.5 4.9 13.7A4.95 4.95 0 0 1 12 6.5a4.95 4.95 0 0 1 7.1 7.2L12 20.5Z"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function MinusIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
      <path d="M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function PlusIcon() {
  return (
    <svg aria-hidden="true" className="h-3.5 w-3.5" viewBox="0 0 16 16" fill="none">
      <path d="M8 3v10M3 8h10" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
      <path
        d="M3.5 3.5 12.5 12.5M12.5 3.5 3.5 12.5"
        stroke="currentColor"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
    </svg>
  );
}

function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { cart, decrementCartItem, productById, removeFromCart, subtotal, updateCartQuantity } =
    useStore();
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

  return (
    <>
      <div
        className={`fixed inset-0 z-40 bg-[rgba(42,25,31,0.22)] transition-opacity ${
          open ? "pointer-events-auto opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
      />
      <aside
        className={`fixed right-0 top-0 z-50 flex h-full w-full max-w-md flex-col bg-[rgba(255,252,249,0.95)] p-5 shadow-[0_18px_80px_rgba(45,28,34,0.24)] backdrop-blur-xl transition-transform duration-300 ${
          open ? "translate-x-0" : "translate-x-full"
        }`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--mauve-deep)]">
              Coșul tău
            </p>
            <h2 className="mt-1 text-3xl font-semibold">Parfumuri alese cu grijă</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="button-secondary h-10 w-10 rounded-full p-0"
            aria-label="Închide coșul"
          >
            <CloseIcon />
          </button>
        </div>

        <div className="mt-5 flex-1 space-y-3 overflow-y-auto pr-1">
          {!detailedCart.length ? (
            <div className="soft-panel rounded-[28px] p-5 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
              Coșul este gol momentan. Alege un parfum din colecțiile de mai jos și îl păstrăm aici
              pentru finalizare rapidă.
            </div>
          ) : (
            detailedCart.map((item) => (
              <article key={item.productId} className="soft-panel hover-card rounded-[28px] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[var(--mauve-deep)]">
                      {item.product.collection}
                    </p>
                    <h3 className="mt-1 text-2xl font-semibold">{item.product.name}</h3>
                    <p className="mt-1 text-sm text-[rgba(45,35,34,0.72)]">{item.product.scent}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeFromCart(item.productId)}
                    className="rounded-full p-2 text-[rgba(45,35,34,0.55)] hover:bg-white"
                    aria-label={`Elimină ${item.product.name}`}
                  >
                    <CloseIcon />
                  </button>
                </div>
                <div className="mt-4 flex items-center justify-between gap-3">
                  <div className="inline-flex items-center rounded-full border border-[var(--line)] bg-white px-2 py-1">
                    <button
                      type="button"
                      onClick={() => decrementCartItem(item.productId)}
                      className="rounded-full p-2 text-[var(--ink)] hover:bg-[rgba(173,142,171,0.12)]"
                      aria-label="Scade cantitatea"
                    >
                      <MinusIcon />
                    </button>
                    <input
                      type="number"
                      min={1}
                      className="w-10 bg-transparent text-center text-sm font-semibold outline-none"
                      value={item.quantity}
                      onChange={(event) =>
                        updateCartQuantity(item.productId, Number(event.target.value) || 1)
                      }
                    />
                    <button
                      type="button"
                      onClick={() => updateCartQuantity(item.productId, item.quantity + 1)}
                      className="rounded-full p-2 text-[var(--ink)] hover:bg-[rgba(173,142,171,0.12)]"
                      aria-label="Crește cantitatea"
                    >
                      <PlusIcon />
                    </button>
                  </div>
                  <p className="text-sm font-semibold text-[var(--mauve-deep)]">
                    {formatCurrency(item.product.price * item.quantity)}
                  </p>
                </div>
              </article>
            ))
          )}
        </div>

        <div className="mt-5 space-y-3 border-t border-[var(--line)] pt-4">
          <div className="flex items-center justify-between text-sm">
            <span className="text-[rgba(45,35,34,0.72)]">Subtotal estimat</span>
            <span className="text-lg font-semibold">{formatCurrency(subtotal)}</span>
          </div>
          <p className="text-xs leading-6 text-[rgba(45,35,34,0.66)]">
            Transportul și plata online se confirmă la finalizare. Pentru colecțiile personalizate,
            echipa Purrfect Scents revine cu toate detaliile.
          </p>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Link href="/checkout" onClick={onClose} className="button-primary flex-1">
              Mergi la checkout
            </Link>
            <a href={makePhoneLink(CONTACT.phone)} className="button-secondary flex-1 text-center">
              Sună acum
            </a>
          </div>
        </div>
      </aside>
    </>
  );
}

export function AppFrame({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { cartCount } = useStore();
  const [cartOpen, setCartOpen] = useState(false);

  return (
    <>
      <CartDrawer open={cartOpen} onClose={() => setCartOpen(false)} />
      <div className="relative">
        <div className="orb left-[8%] top-20 h-28 w-28 bg-[rgba(203,139,63,0.18)]" />
        <div className="orb right-[7%] top-[18rem] h-24 w-24 bg-[rgba(173,142,171,0.18)] [animation-delay:1.2s]" />
        <header className="animate-fade-up sticky top-0 z-30 border-b border-[rgba(65,42,45,0.08)] bg-[rgba(251,244,236,0.82)] backdrop-blur-xl">
          <div className="section-shell flex flex-wrap items-center justify-between gap-4 py-4">
            <Link href="/" className="flex items-center gap-3 transition-transform duration-300 hover:-translate-y-0.5">
              <span className="brand-ring flex h-14 w-14 items-center justify-center rounded-full bg-white">
                <Image
                  src="/images/logo.svg"
                  alt="Purrfect Scents"
                  width={38}
                  height={38}
                  className="h-9 w-9 object-contain"
                />
              </span>
              <span>
                <strong className="block text-xl font-semibold leading-none">Purrfect Scents</strong>
                <span className="mt-1 block text-xs uppercase tracking-[0.24em] text-[var(--mauve-deep)]">
                  Handmade home fragrance
                </span>
              </span>
            </Link>

            <nav className="flex flex-wrap items-center gap-2 rounded-full border border-[var(--line)] bg-[rgba(255,255,255,0.66)] p-1">
              {[
                { href: "/", label: "Acasă" },
                { href: "/checkout", label: "Checkout" }
              ].map((item) => {
                const active = pathname === item.href;

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`nav-pill rounded-full px-4 py-2 text-sm font-semibold ${
                      active
                        ? "bg-[var(--mauve-deep)] text-white"
                        : "text-[var(--ink)] hover:bg-white"
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>

            <div className="flex items-center gap-2">
              <a href="#contact" className="button-secondary hidden sm:inline-flex">
                Contact rapid
              </a>
              <button type="button" onClick={() => setCartOpen(true)} className="button-primary">
                <BagIcon />
                Coș
                <span className="rounded-full bg-white/18 px-2 py-0.5 text-xs">{cartCount}</span>
              </button>
            </div>
          </div>
        </header>

        <main>{children}</main>

        <footer id="contact" className="mt-20 border-t border-[rgba(65,42,45,0.08)] bg-[rgba(255,251,246,0.84)]">
          <div className="section-shell grid gap-8 py-10 lg:grid-cols-[1.25fr_0.9fr_1fr]">
            <div className="space-y-4">
              <p className="eyebrow text-[var(--mauve-deep)]">Universul brandului</p>
              <h2 className="text-4xl font-semibold">Parfumuri mici, gesturi cu impact mare.</h2>
              <p className="max-w-xl text-sm leading-7 text-[rgba(45,35,34,0.74)]">
                Purrfect Scents combină estetica delicată a unui studio artizanal cu o misiune
                reală de bine pentru animale. Fiecare produs este gândit să arate frumos, să miroasă
                memorabil și să spună o poveste care merită dusă mai departe.
              </p>
              <div className="flex flex-wrap gap-2">
                {BRAND_FACTS.map((fact) => (
                  <span
                    key={fact}
                    className="tag-chip rounded-full border border-[var(--line)] bg-white px-4 py-2 text-xs font-semibold uppercase tracking-[0.16em] text-[var(--mauve-deep)]"
                  >
                    {fact}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-3">
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[var(--mauve-deep)]">
                Comenzi și social
              </p>
              <a className="block text-lg font-semibold hover:text-[var(--mauve-deep)]" href={makePhoneLink(CONTACT.phone)}>
                {CONTACT.phone}
              </a>
              <a
                className="block text-sm text-[rgba(45,35,34,0.74)] hover:text-[var(--mauve-deep)]"
                href={CONTACT.facebook}
                target="_blank"
                rel="noreferrer"
              >
                facebook.com/purrfectscents.ro
              </a>
              <a
                className="block text-sm text-[rgba(45,35,34,0.74)] hover:text-[var(--mauve-deep)]"
                href={CONTACT.site}
                target="_blank"
                rel="noreferrer"
              >
                www.purrfectscents.ro
              </a>
            </div>

            <div className="soft-panel hover-card rounded-[28px] p-5">
              <div className="flex items-center gap-2 text-[var(--berry)]">
                <HeartIcon filled />
                <p className="text-sm font-semibold uppercase tracking-[0.22em]">Cu grijă pentru feline</p>
              </div>
              <p className="mt-3 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
                O parte din profit merge către îngrijirea, facturile medicale și adopția pisicilor.
                Pe scurt: fiecare comandă miroase bine și face bine.
              </p>
            </div>
          </div>
        </footer>

        <button
          type="button"
          onClick={() => setCartOpen(true)}
          className="button-primary fixed bottom-5 right-5 z-20 sm:hidden"
        >
          <BagIcon />
          {cartCount}
        </button>
      </div>
    </>
  );
}
