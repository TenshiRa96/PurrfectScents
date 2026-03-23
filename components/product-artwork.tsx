import Image from "next/image";

import { CATEGORY_LABELS, type Product } from "@/core/catalog";
import { getProductImage } from "@/core/product-images";
import { cn } from "@/core/utils";

const ACCENT_MAP: Record<Product["accent"], string> = {
  lavender: "from-[rgba(173,142,171,0.95)] via-[rgba(216,194,214,0.84)] to-white",
  amber: "from-[rgba(203,139,63,0.95)] via-[rgba(249,216,171,0.86)] to-white",
  blush: "from-[rgba(217,150,158,0.92)] via-[rgba(247,212,216,0.86)] to-white",
  sage: "from-[rgba(142,165,141,0.92)] via-[rgba(222,235,221,0.88)] to-white",
  berry: "from-[rgba(177,93,103,0.94)] via-[rgba(244,202,208,0.86)] to-white",
  cloud: "from-[rgba(151,184,214,0.92)] via-[rgba(224,237,248,0.9)] to-white"
};

export function ProductArtwork({ product, compact = false }: { product: Product; compact?: boolean }) {
  const image = getProductImage(product);

  return (
    <div
      className={cn(
        "product-media relative overflow-hidden rounded-[24px] border border-white/70 p-4 shadow-[inset_0_1px_0_rgba(255,255,255,0.5)]",
        compact ? "h-40" : "h-52"
      )}
    >
      {image ? (
        <>
          <Image
            src={image}
            alt={product.name}
            fill
            unoptimized
            sizes={compact ? "(max-width: 1024px) 100vw, 22rem" : "(max-width: 1024px) 100vw, 28rem"}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(33,22,24,0.52)] via-[rgba(33,22,24,0.06)] to-[rgba(255,255,255,0.03)]" />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(255,255,255,0.18),transparent_32%)]" />
        </>
      ) : (
        <>
          <div className={cn("absolute inset-0 bg-gradient-to-br", ACCENT_MAP[product.accent])} />
          <div className="absolute -right-6 top-3 h-28 w-28 rounded-full bg-white/38 blur-sm" />
          <div className="absolute bottom-0 left-0 right-0 h-24 bg-gradient-to-t from-white/80 to-transparent" />
        </>
      )}

      <div className="relative flex h-full flex-col justify-between">
        <div className="flex items-start justify-between gap-3">
          <span
            className={cn(
              "rounded-full font-semibold uppercase",
              compact ? "px-2.5 py-1 text-[9px] tracking-[0.16em]" : "px-3 py-1 text-[10px] tracking-[0.2em]",
              image
                ? "border border-white/26 bg-[rgba(255,255,255,0.1)] text-white/92 backdrop-blur-[1px]"
                : "border border-white/70 bg-white/50 text-[var(--mauve-deep)]"
            )}
          >
            {CATEGORY_LABELS[product.category]}
          </span>
          <span
            className={cn(
              "rounded-full font-semibold uppercase",
              compact ? "px-2.5 py-1 text-[9px] tracking-[0.16em]" : "px-3 py-1 text-[10px] tracking-[0.2em]",
              image
                ? "border border-white/20 bg-[rgba(255,255,255,0.1)] text-white/88 backdrop-blur-[1px]"
                : "bg-[rgba(255,255,255,0.55)] text-[rgba(45,35,34,0.78)]"
            )}
          >
            {product.weight ?? "Handmade"}
          </span>
        </div>

        {image ? (
          <div
            className={cn(
              "rounded-[18px] border border-white/10 bg-[rgba(20,14,16,0.12)] text-white backdrop-blur-[1px]",
              compact ? "max-w-[62%] px-3 py-2.5" : "max-w-[72%] px-3.5 py-3"
            )}
          >
            <p
              className={cn(
                "font-semibold uppercase text-white/84",
                compact
                  ? "line-clamp-2 text-xs leading-5 tracking-[0.16em]"
                  : "line-clamp-2 text-sm leading-5 tracking-[0.2em]"
              )}
            >
              {product.scent}
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="inline-flex h-16 w-16 items-center justify-center rounded-full border border-white/70 bg-white/44 text-center text-2xl font-semibold text-[var(--mauve-deep)] shadow-[0_10px_24px_rgba(255,255,255,0.32)]">
              {product.name
                .split(" ")
                .slice(0, 2)
                .map((part) => part[0])
                .join("")}
            </div>
            <div>
              <p className="text-sm font-semibold uppercase tracking-[0.22em] text-[rgba(45,35,34,0.62)]">
                {product.scent}
              </p>
              <p className="text-sm leading-6 text-[rgba(45,35,34,0.7)]">
                {product.details[0] ?? product.shortDescription}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
