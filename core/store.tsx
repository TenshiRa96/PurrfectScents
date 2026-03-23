"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode
} from "react";

import { DEFAULT_PRODUCTS, type Product } from "@/core/catalog";
import {
  DEFAULT_CUSTOMER_DRAFT,
  type CartItem,
  type CustomerDraft
} from "@/core/order-helpers";
import { fromProductRow, sortProducts } from "@/core/product-helpers";
import { getBrowserSupabaseClient } from "@/core/supabase-public";

type CatalogState = "loading" | "database" | "fallback";

type StoreContextValue = {
  hydrated: boolean;
  catalogState: CatalogState;
  products: Product[];
  cart: CartItem[];
  favorites: string[];
  customerDraft: CustomerDraft;
  cartCount: number;
  subtotal: number;
  addToCart: (productId: string) => void;
  decrementCartItem: (productId: string) => void;
  updateCartQuantity: (productId: string, quantity: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  toggleFavorite: (productId: string) => void;
  updateCustomerDraft: (patch: Partial<CustomerDraft>) => void;
  upsertProduct: (product: Product) => void;
  deleteProduct: (productId: string) => void;
  replaceProducts: (products: Product[]) => void;
  productById: Map<string, Product>;
};

const STORAGE_KEYS = {
  cart: "purrfect-scents.cart",
  favorites: "purrfect-scents.favorites",
  customerDraft: "purrfect-scents.customer"
} as const;

const StoreContext = createContext<StoreContextValue | null>(null);

function readStorage<T>(key: string, fallback: T) {
  if (typeof window === "undefined") {
    return fallback;
  }

  const value = window.localStorage.getItem(key);

  if (!value) {
    return fallback;
  }

  try {
    return JSON.parse(value) as T;
  } catch {
    return fallback;
  }
}

async function loadCatalogFromSupabase() {
  const supabase = getBrowserSupabaseClient();

  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase
    .from("products")
    .select("*")
    .eq("is_active", true)
    .order("featured", { ascending: false })
    .order("collection", { ascending: true })
    .order("name", { ascending: true });

  if (error) {
    throw error;
  }

  if (!data?.length) {
    return [];
  }

  return sortProducts(data.map((row) => fromProductRow(row)));
}

export function StoreProvider({ children }: { children: ReactNode }) {
  const [hydrated, setHydrated] = useState(false);
  const [catalogState, setCatalogState] = useState<CatalogState>("loading");
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [customerDraft, setCustomerDraft] = useState<CustomerDraft>(DEFAULT_CUSTOMER_DRAFT);

  useEffect(() => {
    const storedCart = readStorage<CartItem[]>(STORAGE_KEYS.cart, []);
    const storedFavorites = readStorage<string[]>(STORAGE_KEYS.favorites, []);
    const storedCustomer = readStorage<CustomerDraft>(
      STORAGE_KEYS.customerDraft,
      DEFAULT_CUSTOMER_DRAFT
    );

    setCart(storedCart);
    setFavorites(storedFavorites);
    setCustomerDraft(storedCustomer);
    setHydrated(true);
  }, []);

  useEffect(() => {
    let active = true;

    async function syncCatalog() {
      try {
        const remoteProducts = await loadCatalogFromSupabase();

        if (!active) {
          return;
        }

        if (!remoteProducts?.length) {
          setProducts(DEFAULT_PRODUCTS);
          setCatalogState("fallback");
          return;
        }

        setProducts(remoteProducts);
        setCatalogState("database");
      } catch {
        if (!active) {
          return;
        }

        setProducts(DEFAULT_PRODUCTS);
        setCatalogState("fallback");
      }
    }

    void syncCatalog();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEYS.favorites, JSON.stringify(favorites));
  }, [favorites, hydrated]);

  useEffect(() => {
    if (!hydrated) {
      return;
    }

    window.localStorage.setItem(STORAGE_KEYS.customerDraft, JSON.stringify(customerDraft));
  }, [customerDraft, hydrated]);

  const productById = useMemo(
    () => new Map(products.map((product) => [product.id, product])),
    [products]
  );

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const subtotal = useMemo(
    () =>
      cart.reduce((sum, item) => {
        const product = productById.get(item.productId);
        return sum + (product?.price ?? 0) * item.quantity;
      }, 0),
    [cart, productById]
  );

  const value = useMemo<StoreContextValue>(
    () => ({
      hydrated,
      catalogState,
      products,
      cart,
      favorites,
      customerDraft,
      cartCount,
      subtotal,
      productById,
      addToCart(productId) {
        setCart((current) => {
          const found = current.find((item) => item.productId === productId);

          if (!found) {
            return [...current, { productId, quantity: 1 }];
          }

          return current.map((item) =>
            item.productId === productId
              ? { ...item, quantity: item.quantity + 1 }
              : item
          );
        });
      },
      decrementCartItem(productId) {
        setCart((current) =>
          current
            .map((item) =>
              item.productId === productId
                ? { ...item, quantity: item.quantity - 1 }
                : item
            )
            .filter((item) => item.quantity > 0)
        );
      },
      updateCartQuantity(productId, quantity) {
        if (quantity <= 0) {
          setCart((current) => current.filter((item) => item.productId !== productId));
          return;
        }

        setCart((current) =>
          current.map((item) =>
            item.productId === productId ? { ...item, quantity } : item
          )
        );
      },
      removeFromCart(productId) {
        setCart((current) => current.filter((item) => item.productId !== productId));
      },
      clearCart() {
        setCart([]);
      },
      toggleFavorite(productId) {
        setFavorites((current) =>
          current.includes(productId)
            ? current.filter((id) => id !== productId)
            : [...current, productId]
        );
      },
      updateCustomerDraft(patch) {
        setCustomerDraft((current) => ({ ...current, ...patch }));
      },
      upsertProduct(product) {
        setProducts((current) => {
          const exists = current.some((entry) => entry.id === product.id);

          if (!exists) {
            return sortProducts([product, ...current]);
          }

          return sortProducts(
            current.map((entry) => (entry.id === product.id ? product : entry))
          );
        });
        setCatalogState("database");
      },
      deleteProduct(productId) {
        setProducts((current) => current.filter((product) => product.id !== productId));
        setCart((current) => current.filter((item) => item.productId !== productId));
        setFavorites((current) => current.filter((id) => id !== productId));
      },
      replaceProducts(nextProducts) {
        setProducts(sortProducts(nextProducts));
        setCatalogState("database");
      }
    }),
    [
      catalogState,
      cart,
      cartCount,
      customerDraft,
      favorites,
      hydrated,
      productById,
      products,
      subtotal
    ]
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore() {
  const context = useContext(StoreContext);

  if (!context) {
    throw new Error("useStore must be used inside StoreProvider.");
  }

  return context;
}
