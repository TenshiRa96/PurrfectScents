"use client";

import Link from "next/link";
import { useDeferredValue, useMemo, useState } from "react";

import {
  BRAND_STORY,
  CATEGORY_LABELS,
  CONTACT,
  FAQ,
  PAYMENT_METHODS,
  type Product,
  type ProductCategory
} from "@/core/catalog";
import { useStore } from "@/core/store";
import { formatCurrency } from "@/core/utils";
import { ProductArtwork } from "@/components/product-artwork";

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

function SparkleIcon() {
  return (
    <svg aria-hidden="true" className="h-4 w-4" viewBox="0 0 16 16" fill="none">
      <path
        d="M8 1.5 9.6 6.4 14.5 8l-4.9 1.6L8 14.5 6.4 9.6 1.5 8l4.9-1.6L8 1.5Z"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
    </svg>
  );
}

function ProductCard({ product, index }: { product: Product; index: number }) {
  const { addToCart, favorites, toggleFavorite } = useStore();
  const isFavorite = favorites.includes(product.id);

  return (
    <article
      className="product-tile animate-fade-up border border-[var(--line)] p-5"
      style={{ animationDelay: `${Math.min(index * 70, 420)}ms` }}
    >
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--mauve-deep)]">
            {product.collection}
          </p>
          <h3 className="mt-2 text-3xl font-semibold leading-none">{product.name}</h3>
          {product.englishName ? (
            <p className="mt-2 text-xs font-semibold uppercase tracking-[0.18em] text-[rgba(45,35,34,0.56)]">
              Inspirat de {product.englishName}
            </p>
          ) : null}
        </div>
        <button
          type="button"
          onClick={() => toggleFavorite(product.id)}
          className={`rounded-full border p-2 transition-transform duration-200 hover:-translate-y-0.5 hover:scale-105 ${
            isFavorite
              ? "border-[rgba(177,93,103,0.22)] bg-[rgba(177,93,103,0.12)] text-[var(--berry)]"
              : "border-[var(--line)] bg-white text-[rgba(45,35,34,0.58)]"
          }`}
          aria-label="Adauga la favorite"
        >
          <HeartIcon filled={isFavorite} />
        </button>
      </div>

      <ProductArtwork product={product} />

      <p className="mt-4 text-sm leading-7 text-[rgba(45,35,34,0.74)]">{product.shortDescription}</p>

      <div className="mt-4 flex flex-wrap gap-2">
        {[product.weight, product.duration, product.packaging].filter(Boolean).map((detail) => (
          <span
            key={detail}
            className="rounded-full border border-[var(--line)] bg-white/80 px-3 py-1 text-xs font-semibold text-[rgba(45,35,34,0.68)]"
          >
            {detail}
          </span>
        ))}
      </div>

      <ul className="mt-4 space-y-2 text-sm text-[rgba(45,35,34,0.72)]">
        {product.details.slice(0, 2).map((detail) => (
          <li key={detail} className="flex items-start gap-2">
            <SparkleIcon />
            <span>{detail}</span>
          </li>
        ))}
      </ul>

      <div className="mt-5 flex items-center justify-between gap-3">
        <div>
          <p className="text-xs uppercase tracking-[0.22em] text-[rgba(45,35,34,0.52)]">Pret</p>
          <p className="text-xl font-semibold text-[var(--mauve-deep)]">
            {product.pricePrefix ? `${product.pricePrefix} ` : ""}
            {formatCurrency(product.price)}
          </p>
        </div>
        <button type="button" onClick={() => addToCart(product.id)} className="button-primary">
          Adauga in cos
        </button>
      </div>
    </article>
  );
}

export function Storefront() {
  const { addToCart, favorites, products } = useStore();
  const [activeCategory, setActiveCategory] = useState<"all" | ProductCategory>("all");
  const [search, setSearch] = useState("");
  const deferredSearch = useDeferredValue(search);

  const filteredProducts = useMemo(() => {
    const query = deferredSearch.trim().toLowerCase();

    return products.filter((product) => {
      const matchesCategory =
        activeCategory === "all" ? true : product.category === activeCategory;
      const haystack = [
        product.name,
        product.collection,
        product.shortDescription,
        product.scent,
        ...product.tags
      ]
        .join(" ")
        .toLowerCase();
      const matchesSearch = query ? haystack.includes(query) : true;

      return matchesCategory && matchesSearch;
    });
  }, [activeCategory, deferredSearch, products]);

  const featuredProducts = useMemo(
    () => products.filter((product) => product.featured).slice(0, 3),
    [products]
  );

  const madeToOrder = useMemo(
    () => products.filter((product) => product.madeToOrder || product.seasonal),
    [products]
  );

  const favoriteCount = favorites.length;

  return (
    <div className="pb-16">
      <section className="section-shell pt-8 sm:pt-12">
        <div className="glass-panel animate-fade-up grid overflow-hidden rounded-[36px] lg:grid-cols-[1.1fr_0.9fr]">
          <div className="relative overflow-hidden p-6 sm:p-8 lg:p-10">
            <div className="grid-dots absolute inset-0 opacity-80" />
            <div className="relative max-w-2xl">
              <p className="eyebrow text-[var(--mauve-deep)]">Purrfect Scents</p>
              <h1 className="mt-5 text-5xl font-semibold leading-[0.92] sm:text-6xl lg:text-7xl">
                E-shop parfumat pentru cadouri, acasa si evenimente cu suflet.
              </h1>
              <p className="mt-6 max-w-xl text-base leading-8 text-[rgba(45,35,34,0.78)] sm:text-lg">
                Handmade in Romania, cu ceara naturala, design de colectie si un brand care sustine
                direct ingrijirea si adoptia pisicilor.
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <a href="#catalog" className="button-primary">
                  Descopera colectiile
                </a>
                <Link href="/checkout" className="button-secondary">
                  Finalizeaza comanda
                </Link>
              </div>

              <div className="mt-8 grid gap-3 sm:grid-cols-3">
                <div className="soft-panel hover-card animate-fade-up rounded-[26px] p-4 [animation-delay:120ms]">
                  <p className="text-xs uppercase tracking-[0.2em] text-[rgba(45,35,34,0.54)]">
                    Favorite
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-[var(--mauve-deep)]">
                    {favoriteCount}
                  </p>
                  <p className="mt-1 text-sm text-[rgba(45,35,34,0.72)]">salvate local in browser</p>
                </div>
                <div className="soft-panel hover-card animate-fade-up rounded-[26px] p-4 [animation-delay:180ms]">
                  <p className="text-xs uppercase tracking-[0.2em] text-[rgba(45,35,34,0.54)]">
                    Colectii
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-[var(--mauve-deep)]">5</p>
                  <p className="mt-1 text-sm text-[rgba(45,35,34,0.72)]">
                    de la wardrobe fresheners la favoruri
                  </p>
                </div>
                <div className="soft-panel hover-card animate-fade-up rounded-[26px] p-4 [animation-delay:240ms]">
                  <p className="text-xs uppercase tracking-[0.2em] text-[rgba(45,35,34,0.54)]">
                    Impact
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-[var(--mauve-deep)]">1 comanda</p>
                  <p className="mt-1 text-sm text-[rgba(45,35,34,0.72)]">
                    = parfum frumos + sprijin pentru feline
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="relative overflow-hidden border-t border-[var(--line)] p-6 sm:p-8 lg:border-l lg:border-t-0">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(173,142,171,0.18),transparent_34%),radial-gradient(circle_at_bottom_left,rgba(203,139,63,0.22),transparent_34%)]" />
            <div className="relative grid gap-4">
              {featuredProducts.map((product, index) => (
                <div
                  key={product.id}
                  className={`soft-panel hover-card animate-fade-up rounded-[28px] p-4 ${index === 0 ? "lg:translate-x-4" : ""}`}
                  style={{ animationDelay: `${180 + index * 90}ms` }}
                >
                  <div className="grid gap-4 sm:grid-cols-[0.8fr_1.2fr] sm:items-center">
                    <ProductArtwork product={product} compact />
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-[var(--mauve-deep)]">
                        Alegere vedeta
                      </p>
                      <h2 className="mt-2 text-3xl font-semibold">{product.name}</h2>
                      <p className="mt-2 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
                        {product.shortDescription}
                      </p>
                      <div className="mt-4 flex items-center justify-between gap-3">
                        <span className="text-sm font-semibold text-[var(--mauve-deep)]">
                          {formatCurrency(product.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => addToCart(product.id)}
                          className="button-secondary"
                        >
                          In cos
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section id="catalog" className="section-shell mt-16">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="eyebrow text-[var(--mauve-deep)]">Catalog activ</p>
            <h2 className="section-title mt-5">Alege parfumul, forma si colectia potrivita.</h2>
            <p className="mt-4 text-sm leading-7 text-[rgba(45,35,34,0.76)]">
              Catalogul este sincronizat din Supabase, iar cardurile folosesc imaginile reale din
              catalogul Purrfect Scents atunci cand produsul nu are inca o imagine proprie urcata.
            </p>
          </div>

          <div className="soft-panel animate-fade-up flex flex-col gap-3 rounded-[28px] p-4 [animation-delay:120ms] sm:flex-row sm:items-center">
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Cauta dupa parfum, colectie sau tag"
              className="w-full rounded-full border border-[var(--line)] bg-white px-4 py-3 text-sm outline-none"
            />
            <Link href="/checkout" className="button-primary whitespace-nowrap">
              Vezi checkout
            </Link>
          </div>
        </div>

        <div className="mt-8 flex flex-wrap gap-2">
          <button
            type="button"
            onClick={() => setActiveCategory("all")}
            className={`filter-pill rounded-full px-4 py-2 text-sm font-semibold ${
              activeCategory === "all"
                ? "bg-[var(--mauve-deep)] text-white"
                : "border border-[var(--line)] bg-white text-[var(--ink)]"
            }`}
          >
            Toate
          </button>
          {(Object.keys(CATEGORY_LABELS) as ProductCategory[]).map((category) => (
            <button
              type="button"
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`filter-pill rounded-full px-4 py-2 text-sm font-semibold ${
                activeCategory === category
                  ? "bg-[var(--mauve-deep)] text-white"
                  : "border border-[var(--line)] bg-white text-[var(--ink)]"
              }`}
            >
              {CATEGORY_LABELS[category]}
            </button>
          ))}
        </div>

        <div className="mt-8 grid gap-5 lg:grid-cols-2 xl:grid-cols-3">
          {filteredProducts.map((product, index) => (
            <ProductCard key={product.id} product={product} index={index} />
          ))}
        </div>

        {!filteredProducts.length ? (
          <div className="soft-panel mt-8 rounded-[28px] p-5 text-sm text-[rgba(45,35,34,0.72)]">
            Nu am gasit produse pentru filtrul ales. Incearca alt parfum sau schimba colectia.
          </div>
        ) : null}
      </section>

      <section className="section-shell mt-16 grid gap-6 lg:grid-cols-[1fr_1.05fr]">
        <div className="glass-panel animate-fade-up rounded-[34px] p-6 sm:p-8">
          <p className="eyebrow text-[var(--mauve-deep)]">Comenzi speciale</p>
          <h2 className="mt-5 text-4xl font-semibold">
            Marturii si colectii sezoniere care merita un loc separat.
          </h2>
          <p className="mt-4 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
            Pentru nunti, botezuri, cadouri corporate sau perioade speciale precum Martisor,
            magazinul are produse gandite pentru personalizare si confirmare manuala.
          </p>
          <div className="mt-6 grid gap-4">
            {madeToOrder.slice(0, 4).map((product, index) => (
              <div
                key={product.id}
                className="soft-panel hover-card animate-fade-up grid gap-4 rounded-[28px] p-4 sm:grid-cols-[0.8fr_1.2fr] sm:items-center"
                style={{ animationDelay: `${120 + index * 90}ms` }}
              >
                <ProductArtwork product={product} compact />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--mauve-deep)]">
                    {product.collection}
                  </p>
                  <h3 className="mt-2 text-3xl font-semibold">{product.name}</h3>
                  <p className="mt-2 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
                    {product.shortDescription}
                  </p>
                  <p className="mt-3 text-sm font-semibold text-[var(--mauve-deep)]">
                    {product.pricePrefix ? `${product.pricePrefix} ` : ""}
                    {formatCurrency(product.price)}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6">
          <div className="soft-panel animate-fade-up rounded-[34px] p-6 sm:p-8 [animation-delay:90ms]">
            <p className="eyebrow text-[var(--mauve-deep)]">Plata si incredere</p>
            <h2 className="mt-5 text-4xl font-semibold">Metode populare in Romania, pregatite pentru activare.</h2>
            <div className="mt-6 space-y-3">
              {PAYMENT_METHODS.map((method, index) => (
                <article
                  key={method.id}
                  className="choice-card animate-fade-up rounded-[24px] border border-[var(--line)] bg-white/80 p-4"
                  style={{ animationDelay: `${180 + index * 70}ms` }}
                >
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="text-xl font-semibold">{method.name}</h3>
                    <span
                      className={`rounded-full px-3 py-1 text-[10px] font-semibold uppercase tracking-[0.2em] ${
                        method.availability === "available"
                          ? "bg-[rgba(142,165,141,0.15)] text-[var(--sage)]"
                          : "bg-[rgba(203,139,63,0.14)] text-[var(--amber)]"
                      }`}
                    >
                      {method.availability === "available" ? "Disponibil acum" : "In integrare"}
                    </span>
                  </div>
                  <p className="mt-2 text-sm leading-7 text-[rgba(45,35,34,0.72)]">
                    {method.summary}
                  </p>
                </article>
              ))}
            </div>
          </div>

          <div className="glass-panel animate-fade-up rounded-[34px] p-6 sm:p-8 [animation-delay:150ms]">
            <p className="eyebrow text-[var(--mauve-deep)]">Despre brand</p>
            <div className="mt-5 space-y-4">
              {BRAND_STORY.map((paragraph) => (
                <p key={paragraph} className="text-sm leading-7 text-[rgba(45,35,34,0.74)]">
                  {paragraph}
                </p>
              ))}
            </div>
            <a
              href={CONTACT.facebook}
              target="_blank"
              rel="noreferrer"
              className="button-secondary mt-6"
            >
              Pagina de Facebook
            </a>
          </div>
        </div>
      </section>

      <section className="section-shell mt-16 grid gap-6 lg:grid-cols-[0.95fr_1.05fr]">
        <div className="soft-panel animate-fade-up rounded-[34px] p-6 sm:p-8">
          <p className="eyebrow text-[var(--mauve-deep)]">Intrebari frecvente</p>
          <div className="mt-5 space-y-4">
            {FAQ.map((item, index) => (
              <article
                key={item.question}
                className="choice-card animate-fade-up rounded-[26px] border border-[var(--line)] bg-white/72 p-5"
                style={{ animationDelay: `${140 + index * 70}ms` }}
              >
                <h3 className="text-2xl font-semibold">{item.question}</h3>
                <p className="mt-2 text-sm leading-7 text-[rgba(45,35,34,0.74)]">{item.answer}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="glass-panel animate-fade-up rounded-[34px] p-6 sm:p-8 [animation-delay:120ms]">
          <p className="eyebrow text-[var(--mauve-deep)]">Construieste comanda</p>
          <h2 className="mt-5 text-4xl font-semibold">Finalizeaza fara cont si revino usor data viitoare.</h2>
          <p className="mt-4 text-sm leading-7 text-[rgba(45,35,34,0.74)]">
            Datele de livrare raman locale pentru comenzile viitoare rapide, iar produsele si
            comenzile confirmate merg in Supabase. In felul acesta clientul comanda fara cont, dar
            magazinul ramane administrat centralizat.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link href="/checkout" className="button-primary">
              Checkout fara cont
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
