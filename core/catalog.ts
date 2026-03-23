export type ProductCategory =
  | "wardrobe-freshener"
  | "candle"
  | "wax-melt"
  | "event-favor"
  | "seasonal";

export type ProductAccent =
  | "lavender"
  | "amber"
  | "blush"
  | "sage"
  | "berry"
  | "cloud";

export type Product = {
  id: string;
  slug: string;
  name: string;
  englishName?: string;
  category: ProductCategory;
  collection: string;
  shortDescription: string;
  scent: string;
  price: number;
  pricePrefix?: "de la";
  weight?: string;
  duration?: string;
  packaging?: string;
  details: string[];
  tags: string[];
  accent: ProductAccent;
  featured?: boolean;
  seasonal?: boolean;
  madeToOrder?: boolean;
  image?: string | null;
};

export type PaymentMethod = {
  id: string;
  name: string;
  summary: string;
  availability: "available" | "ready-for-integration";
};

export type DeliveryMethod = {
  id: string;
  name: string;
  summary: string;
  feeLabel: string;
};

export const CATEGORY_LABELS: Record<ProductCategory, string> = {
  "wardrobe-freshener": "Odorizante de dulap",
  candle: "Lumânări parfumate",
  "wax-melt": "Wax melts",
  "event-favor": "Mărturii",
  seasonal: "Colecții sezoniere"
};

export const BRAND_FACTS = [
  "Handmade în România",
  "Ceară naturală și parfumuri atent selecționate",
  "O parte din profit susține îngrijirea și adopția pisicilor"
];

export const CONTACT = {
  phone: "0762 553 539",
  facebook: "https://www.facebook.com/purrfectscents.ro",
  site: "https://www.purrfectscents.ro",
  adminPath: "/admin"
};

export const PAYMENT_METHODS: PaymentMethod[] = [
  {
    id: "cash-on-delivery",
    name: "Ramburs",
    summary: "Clientul plătește la livrare, potrivit pentru comenzi rapide și simple.",
    availability: "available"
  },
  {
    id: "bank-transfer",
    name: "Transfer bancar",
    summary: "Ideal pentru comenzi personalizate, mărturii sau avansuri de producție.",
    availability: "available"
  },
  {
    id: "netopia",
    name: "Card online prin NETOPIA Payments",
    summary: "Pregătit la nivel de UX; activarea reală cere cont comerciant și integrare server-side.",
    availability: "ready-for-integration"
  },
  {
    id: "euplatesc",
    name: "Card online prin euPlatesc",
    summary: "A doua opțiune populară în România, configurabilă ulterior pentru plată live.",
    availability: "ready-for-integration"
  }
];

export const DELIVERY_METHODS: DeliveryMethod[] = [
  {
    id: "courier",
    name: "Curier rapid",
    summary: "Taxa de transport se confirmă după verificarea localității și volumului.",
    feeLabel: "Cost confirmat ulterior"
  },
  {
    id: "pickup",
    name: "Ridicare de la târg / întâlnire stabilită",
    summary: "Util pentru comenzi locale sau preluare la evenimente și pop-up-uri.",
    feeLabel: "0 RON"
  },
  {
    id: "custom",
    name: "Comandă personalizată",
    summary: "Pentru mărturii, serii speciale și loturi corporate cu termen stabilit.",
    feeLabel: "Se estimează la confirmare"
  }
];

export const BRAND_STORY = [
  "Purrfect Scents este un brand artizanal local, specializat în produse parfumate realizate manual, în serii mici.",
  "Brandul pune accent pe calitate, estetică și soluții sustenabile, oferind produse potrivite atât pentru cadouri, cât și pentru colaborări speciale.",
  "Fiecare achiziție contribuie la îngrijirea, facturile medicale și adopția micilor feline."
];

export const FAQ = [
  {
    question: "Cum funcționează coșul fără cont?",
    answer:
      "Coșul și datele de livrare se salvează local în browser pentru a face comenzile ulterioare mai rapide, fără a obliga clientul să își creeze cont."
  },
  {
    question: "Pot primi un parfum sau o culoare personalizată?",
    answer:
      "Da. Colecțiile de mărturii și o parte dintre produsele sezoniere sunt gândite special pentru personalizare și confirmare manuală."
  },
  {
    question: "Cum sunt livrate produsele?",
    answer:
      "Site-ul pregătește sumarul comenzii și oferă contact rapid. Pentru costul exact de transport și pentru comenzile speciale, confirmarea se face direct cu Purrfect Scents."
  }
];

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "lavender-mist",
    slug: "lavender-mist",
    name: "Lavender Mist",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "Parfumează discret dulapurile, sertarele și colțurile mici ale casei.",
    scent: "Lavandă",
    price: 19.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: [
      "Ceară parfumată realizată manual",
      "Poate fi reutilizată în topitor după ce parfumul scade în intensitate"
    ],
    tags: ["handmade", "dulap", "sustenabil"],
    accent: "lavender",
    featured: true
  },
  {
    id: "vanilla-paws",
    slug: "vanilla-paws",
    name: "Vanilla Paws",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "Un parfum cald, dulce și foarte prietenos pentru spațiile textile.",
    scent: "Vanilie",
    price: 19.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: ["Odorizant delicat pentru garderobă", "Reutilizabil în topitor de ceară"],
    tags: ["vanilie", "cadou", "cozy"],
    accent: "amber"
  },
  {
    id: "coffee-break",
    slug: "coffee-break",
    name: "Coffee Break",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "Aromă rotundă de cafea cu lapte, perfectă pentru sertare și birouri.",
    scent: "Cafea cu lapte",
    price: 19.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: ["Difuzare treptată", "Reutilizare tip wax melt"],
    tags: ["cafea", "warm", "home office"],
    accent: "amber"
  },
  {
    id: "black-cherry-wardrobe",
    slug: "black-cherry-wardrobe",
    name: "Black Cherry",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "O notă fructată intensă pentru spații mici care cer personalitate.",
    scent: "Cireșe negre",
    price: 19.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: ["Realizat manual", "Ideal pentru dulap, sertar sau dressing"],
    tags: ["fructat", "cireșe", "statement"],
    accent: "berry"
  },
  {
    id: "lemon-breeze",
    slug: "lemon-breeze",
    name: "Lemon Breeze",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "Prospețime clară de lemongrass pentru o garderobă aerisită.",
    scent: "Lemongrass",
    price: 19.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: ["Perfect pentru spații mici", "Reutilizare responsabilă"],
    tags: ["fresh", "lemongrass", "clean"],
    accent: "sage"
  },
  {
    id: "pink-blossom",
    slug: "pink-blossom",
    name: "Pink Blossom",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "Parfum floral luminos, cu un vibe romantic și curat.",
    scent: "Floral",
    price: 19.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: ["Difuzare lentă și plăcută", "Potrivit pentru gifting"],
    tags: ["floral", "pink", "giftable"],
    accent: "blush"
  },
  {
    id: "pure-cotton",
    slug: "pure-cotton",
    name: "Pure Cotton",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "Senzația de bumbac proaspăt, simplă și extrem de versatilă.",
    scent: "Bumbac curat",
    price: 19.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: ["Parfum discret", "Excelent pentru comenzi recurente"],
    tags: ["clean", "textile", "everyday"],
    accent: "cloud"
  },
  {
    id: "joie-de-vivre-wardrobe",
    slug: "joie-de-vivre-wardrobe",
    name: "Joie de Vivre",
    englishName: "La vie est belle",
    category: "wardrobe-freshener",
    collection: "Odorizante de dulap",
    shortDescription: "Interpretare dulce-florală, cu aer de parfum iconic.",
    scent: "La vie est belle",
    price: 21.9,
    weight: "25g",
    duration: "Până la 3 luni",
    packaging: "Plic transparent sau cutie cadou",
    details: ["Textură parfumată handmade", "Creat pentru spații mici și cadouri"],
    tags: ["iconic", "floral", "feminine"],
    accent: "blush"
  },
  {
    id: "blooming-crystal",
    slug: "blooming-crystal",
    name: "Blooming Crystal",
    category: "candle",
    collection: "Lumânări parfumate",
    shortDescription: "Lumânare florală decorativă, gândită pentru cadouri rafinate.",
    scent: "Floral variat: iasomie, liliac, margarete, bujori",
    price: 31.9,
    weight: "55g",
    duration: "8-10 ore",
    details: [
      "Flori decorative în variații de culoare",
      "Ceară de soia și parfumuri atent selecționate"
    ],
    tags: ["floral", "cadou", "soy wax"],
    accent: "blush",
    featured: true
  },
  {
    id: "purrfect-berry-jar",
    slug: "purrfect-berry-jar",
    name: "Purrfect Berry Jar",
    category: "candle",
    collection: "Lumânări parfumate",
    shortDescription: "Raspberry jar cu toppinguri din ceară și prezentare de desert.",
    scent: "Zmeură",
    price: 34.9,
    weight: "55g",
    duration: "8-10 ore",
    details: ["Decor cu mix de fructe din ceară de soia", "Foarte potrivită pentru gifting"],
    tags: ["berry", "dessert", "giftable"],
    accent: "berry"
  },
  {
    id: "mandarin-puree",
    slug: "mandarin-puree",
    name: "Mandarin Puree",
    category: "candle",
    collection: "Lumânări parfumate",
    shortDescription: "Marble jar citric cu felii de mandarină sculptate din ceară.",
    scent: "Mandarine",
    price: 44.9,
    weight: "100g",
    duration: "20-25 ore",
    details: [
      "Design marble",
      "Decor cu felii de mandarine din ceară de soia"
    ],
    tags: ["citrus", "statement", "jar candle"],
    accent: "amber",
    featured: true
  },
  {
    id: "roasted-espresso",
    slug: "roasted-espresso",
    name: "Roasted Espresso",
    category: "candle",
    collection: "Lumânări parfumate",
    shortDescription: "Cafea cu lapte într-un recipient cu aspect dessert-barista.",
    scent: "Cafea cu lapte",
    price: 44.9,
    weight: "100g",
    duration: "20-25 ore",
    details: ["Decor cu boabe de cafea", "Design marble"],
    tags: ["coffee", "cozy", "gourmand"],
    accent: "amber"
  },
  {
    id: "black-cherry-sorbet",
    slug: "black-cherry-sorbet",
    name: "Black Cherry Sorbet",
    category: "candle",
    collection: "Lumânări parfumate",
    shortDescription: "Candle jar cu personalitate, finisată cu cireșe decorative.",
    scent: "Cireșe negre",
    price: 44.9,
    weight: "100g",
    duration: "20-25 ore",
    details: ["Decor cu cireșe din ceară de soia", "Design marble"],
    tags: ["fruity", "premium", "dessert look"],
    accent: "berry"
  },
  {
    id: "mandarin-bliss",
    slug: "mandarin-bliss",
    name: "Mandarin Bliss",
    category: "wax-melt",
    collection: "Wax melts",
    shortDescription: "Wax melts citrice, vibrante și ușor de iubit la prima topire.",
    scent: "Mandarine",
    price: 24.9,
    weight: "50g",
    details: ["Felii de mandarine din ceară de soia", "Pentru topitoare de ceară"],
    tags: ["wax melt", "citrus", "home fragrance"],
    accent: "amber",
    featured: true
  },
  {
    id: "joie-de-vivre-melt",
    slug: "joie-de-vivre-melt",
    name: "Joie de Vivre",
    englishName: "La vie est belle",
    category: "wax-melt",
    collection: "Wax melts",
    shortDescription: "Melt floral-gourmand cu inimioare în tonuri de roz și roșu.",
    scent: "La vie est belle",
    price: 24.9,
    weight: "50g",
    details: ["Mix de inimioare din ceară de soia", "Parfum intens la topire"],
    tags: ["heart melts", "romantic", "statement"],
    accent: "blush"
  },
  {
    id: "cloud-nine",
    slug: "cloud-nine",
    name: "Cloud Nine",
    category: "wax-melt",
    collection: "Wax melts",
    shortDescription: "Norișori parfumați pentru o atmosferă curată și liniștitoare.",
    scent: "Bumbac curat",
    price: 24.9,
    weight: "50g",
    details: ["Norișori din ceară de soia în tonuri de albastru", "Pentru topitoare"],
    tags: ["cotton", "soft", "airy"],
    accent: "cloud"
  },
  {
    id: "vanilla-bliss",
    slug: "vanilla-bliss",
    name: "Vanilla Bliss",
    category: "wax-melt",
    collection: "Wax melts",
    shortDescription: "Vanilie catifelată în formă de inimioare parfumate.",
    scent: "Vanilie",
    price: 24.9,
    weight: "50g",
    details: ["Inimioare din ceară de soia", "Topire curată și parfum persistent"],
    tags: ["vanilla", "sweet", "heart melts"],
    accent: "amber"
  },
  {
    id: "strawberry-bliss",
    slug: "strawberry-bliss",
    name: "Strawberry Bliss",
    category: "wax-melt",
    collection: "Wax melts",
    shortDescription: "Melt fructat cu inimioare roz și vibe jucăuș.",
    scent: "Căpșuni",
    price: 24.9,
    weight: "50g",
    details: ["Inimioare roz din ceară de soia", "Colecție cu accent vizual puternic"],
    tags: ["strawberry", "pink", "playful"],
    accent: "berry"
  },
  {
    id: "trio-blossom-bowl",
    slug: "trio-blossom-bowl",
    name: "Trio Blossom Bowl",
    category: "event-favor",
    collection: "Mărturii nuntă / botez",
    shortDescription: "Bol floral personalizabil pentru evenimente care vor să rămână în memorie.",
    scent: "Parfumul și culorile se stabilesc împreună cu clientul",
    price: 26.9,
    pricePrefix: "de la",
    weight: "35g",
    details: ["Diametru 7.5cm", "Din ceară de soia", "Complet personalizabil"],
    tags: ["wedding favors", "custom", "soy wax"],
    accent: "blush",
    madeToOrder: true
  },
  {
    id: "bubble-joy",
    slug: "bubble-joy",
    name: "Bubble Joy",
    category: "event-favor",
    collection: "Mărturii nuntă / botez",
    shortDescription: "Formă modernă și fotogenică, perfectă pentru candy bar sau favor table.",
    scent: "Parfumul și culorile se stabilesc împreună cu clientul",
    price: 22.9,
    pricePrefix: "de la",
    weight: "30g",
    details: ["Din ceară de soia", "Configurabil pentru tematica evenimentului"],
    tags: ["minimal", "event", "custom palette"],
    accent: "cloud",
    madeToOrder: true
  },
  {
    id: "eternal-spring",
    slug: "eternal-spring",
    name: "Eternal Spring",
    category: "event-favor",
    collection: "Mărturii nuntă / botez",
    shortDescription: "Piesă florală cu volum mai mare, creată pentru un decor memorabil.",
    scent: "Parfumul și culorile se stabilesc împreună cu clientul",
    price: 29.9,
    pricePrefix: "de la",
    weight: "50g",
    details: ["Diametru 8.5cm", "Din ceară de soia", "Executat manual în serii mici"],
    tags: ["statement favor", "spring", "custom"],
    accent: "sage",
    madeToOrder: true
  },
  {
    id: "endless-petal",
    slug: "endless-petal",
    name: "Endless Petal",
    category: "event-favor",
    collection: "Mărturii nuntă / botez",
    shortDescription: "Mărturie florală delicată, cu prezență elegantă pe masă.",
    scent: "Parfumul și culorile se stabilesc împreună cu clientul",
    price: 18.9,
    pricePrefix: "de la",
    weight: "18g",
    details: ["Din bază de săpun", "Realizată pentru loturi personalizate"],
    tags: ["soap base", "floral", "favors"],
    accent: "lavender",
    madeToOrder: true
  },
  {
    id: "purrfect-love",
    slug: "purrfect-love",
    name: "Purrfect Love",
    category: "event-favor",
    collection: "Mărturii nuntă / botez",
    shortDescription: "Accesoriu mic și expresiv, potrivit pentru seturi romantice.",
    scent: "Parfumul și culorile se stabilesc împreună cu clientul",
    price: 19.9,
    pricePrefix: "de la",
    weight: "33g",
    details: ["Din bază de săpun", "Ideal pentru seriile tematice de nuntă"],
    tags: ["romantic", "soap base", "custom"],
    accent: "berry",
    madeToOrder: true
  },
  {
    id: "baby-bear",
    slug: "baby-bear",
    name: "Baby Bear",
    category: "event-favor",
    collection: "Mărturii nuntă / botez",
    shortDescription: "Perfect pentru botez și evenimente cu note jucăușe sau pastelate.",
    scent: "Parfumul și culorile se stabilesc împreună cu clientul",
    price: 21.9,
    pricePrefix: "de la",
    weight: "40g",
    details: ["Din bază de săpun", "Look prietenos, potrivit pentru evenimente de familie"],
    tags: ["baptism", "cute", "soap base"],
    accent: "cloud",
    madeToOrder: true
  },
  {
    id: "royal-rose",
    slug: "royal-rose",
    name: "Royal Rose",
    category: "event-favor",
    collection: "Mărturii nuntă / botez",
    shortDescription: "Interpretare florală clasică, cu finisaj elegant și ceremonial.",
    scent: "Parfumul și culorile se stabilesc împreună cu clientul",
    price: 20.9,
    pricePrefix: "de la",
    weight: "30g",
    details: ["Din bază de săpun", "Personalizare după paleta evenimentului"],
    tags: ["rose", "classic", "custom"],
    accent: "blush",
    madeToOrder: true
  },
  {
    id: "fir-de-lalea",
    slug: "fir-de-lalea",
    name: "Fir de lalea",
    category: "seasonal",
    collection: "Colecția de Mărțișor",
    shortDescription: "Mărțișor parfumat cu aspect floral, gata de oferit.",
    scent: "Floral sau vanilie",
    price: 24.9,
    pricePrefix: "de la",
    weight: "45g / fir",
    packaging: "Hârtie florală și mesaj “O primăvară frumoasă!”",
    details: ["Din bază de săpun", "Șnur specific sărbătorii"],
    tags: ["martisor", "spring", "gift"],
    accent: "blush",
    seasonal: true,
    madeToOrder: true
  },
  {
    id: "martisor-margareta",
    slug: "martisor-margareta",
    name: "Mărțișor margaretă",
    category: "seasonal",
    collection: "Colecția de Mărțișor",
    shortDescription: "Margaretă parfumată pe cartonaș, cu prezentare premium de impuls.",
    scent: "Floral, culori variate",
    price: 12.9,
    pricePrefix: "de la",
    weight: "18g",
    packaging: "Cartonaș cu mesaj “O primăvară frumoasă!”",
    details: ["Din ceară de soia", "Format compact pentru vânzări sezoniere"],
    tags: ["martisor", "daisy", "impulse buy"],
    accent: "sage",
    seasonal: true
  },
  {
    id: "buchet-de-lalele",
    slug: "buchet-de-lalele",
    name: "Buchet de lalele",
    category: "seasonal",
    collection: "Colecția de Mărțișor",
    shortDescription: "Buchet parfumat gata de oferit, cu impact vizual imediat.",
    scent: "Floral sau vanilie",
    price: 28.9,
    pricePrefix: "de la",
    weight: "100g",
    packaging: "Ambalate în tulle cu șnur specific sărbătorii",
    details: ["Din bază de săpun", "Ideal pentru serii sezoniere limitate"],
    tags: ["bouquet", "martisor", "premium gift"],
    accent: "lavender",
    seasonal: true,
    madeToOrder: true
  },
  {
    id: "martisor-wardrobe-freshener",
    slug: "martisor-wardrobe-freshener",
    name: "Odorizant de dulap",
    category: "seasonal",
    collection: "Colecția de Mărțișor",
    shortDescription: "Mărțișor care continuă să parfumeze garderoba mult după oferire.",
    scent: "Parfum variat",
    price: 16.9,
    pricePrefix: "de la",
    weight: "25g",
    packaging: "Ambalat cu șnur specific sărbătorii",
    details: ["Din ceară de soia", "Cadou practic și parfumat"],
    tags: ["martisor", "wardrobe", "seasonal"],
    accent: "amber",
    seasonal: true
  }
];
