export type StorefrontThemeId =
  | "cobalt"
  | "midnight"
  | "kuliner"
  | "minimalis"
  | "brutalist"
  | "brutalist-noir"
  | "brutalist-lime"
  | "sky"
  | "nusantara"
  | "matcha-atelier";

export type StorefrontHeaderLayout =
  | "banner-modern"
  | "midnight-stage"
  | "split-warm"
  | "centered-gallery"
  | "brutalist-grid"
  | "sky-cerulean";

export type StorefrontThemeCategory = "Semua" | "Brutalist" | "Terang" | "Gelap";

export interface StorefrontThemeSpec {
  id: StorefrontThemeId;
  name: string;
  badge: string;
  description: string;
  headerLayout: StorefrontHeaderLayout;
  categoryGroup: Exclude<StorefrontThemeCategory, "Semua">;
  isDark: boolean;
  isBrutalist?: boolean;
  swatches: [string, string, string];
  vars: {
    "--store-bg": string;
    "--store-surface": string;
    "--store-surface-2": string;
    "--store-ink": string;
    "--store-muted": string;
    "--store-rule": string;
    "--store-accent": string;
    "--store-accent-ink": string;
    "--store-hero-grad": string;
  };
}

export const STOREFRONT_THEMES: readonly StorefrontThemeSpec[] = [
  {
    id: "cobalt",
    name: "Cobalt Modern",
    badge: "Bawaan Marketplace",
    description:
      "Header biru Attitude tegas dengan kartu katalog putih bersih dan tombol aksi kontras tinggi.",
    headerLayout: "banner-modern",
    categoryGroup: "Terang",
    isDark: false,
    swatches: ["#0033FF", "#977DFF", "#FFFFFF"],
    vars: {
      "--store-bg": "#F8F9FC",
      "--store-surface": "#FFFFFF",
      "--store-surface-2": "#F0F3FA",
      "--store-ink": "#00033D",
      "--store-muted": "#4E5578",
      "--store-rule": "#DFE4F2",
      "--store-accent": "#0033FF",
      "--store-accent-ink": "#FFFFFF",
      "--store-hero-grad": "linear-gradient(135deg, #00033D 0%, #0600AB 55%, #0033FF 100%)",
    },
  },
  {
    id: "midnight",
    name: "Midnight Boutique",
    badge: "Mode Malam Elegan",
    description:
      "Panggung gelap Midnight Abyss dengan aksen Periwinkle Iris untuk fashion, tenun, dan kriya premium.",
    headerLayout: "midnight-stage",
    categoryGroup: "Gelap",
    isDark: true,
    swatches: ["#00033D", "#977DFF", "#FFCCF2"],
    vars: {
      "--store-bg": "#0A0D18",
      "--store-surface": "#12172A",
      "--store-surface-2": "#181F36",
      "--store-ink": "#F6F8FF",
      "--store-muted": "#9CA6C7",
      "--store-rule": "#232C4B",
      "--store-accent": "#977DFF",
      "--store-accent-ink": "#00033D",
      "--store-hero-grad": "linear-gradient(135deg, #00033D 0%, #161052 55%, #0033FF 100%)",
    },
  },
  {
    id: "kuliner",
    name: "Blush Kuliner",
    badge: "Hangat & Menggugah",
    description:
      "Tata letak 2 kolom berdampingan bernuansa Soft Blush Pearl & Rose Glow untuk kuliner dan oleh-oleh.",
    headerLayout: "split-warm",
    categoryGroup: "Terang",
    isDark: false,
    swatches: ["#F2E6EE", "#FFCCF2", "#0600AB"],
    vars: {
      "--store-bg": "#FCF6FA",
      "--store-surface": "#FFFFFF",
      "--store-surface-2": "#F2E6EE",
      "--store-ink": "#00033D",
      "--store-muted": "#564863",
      "--store-rule": "#E6D2E0",
      "--store-accent": "#0600AB",
      "--store-accent-ink": "#FFFFFF",
      "--store-hero-grad": "linear-gradient(135deg, #F2E6EE 0%, #FFCCF2 52%, #E5DCFF 100%)",
    },
  },
  {
    id: "minimalis",
    name: "Galeri Bersih",
    badge: "Fokus Foto Produk",
    description:
      "Header terpusat bergaya ruang pamer minimalis agar detail foto produk kriya dan herbal tampil menonjol.",
    headerLayout: "centered-gallery",
    categoryGroup: "Terang",
    isDark: false,
    swatches: ["#FFFFFF", "#E6EAFA", "#0033FF"],
    vars: {
      "--store-bg": "#FFFFFF",
      "--store-surface": "#FFFFFF",
      "--store-surface-2": "#F5F7FC",
      "--store-ink": "#00033D",
      "--store-muted": "#525A7A",
      "--store-rule": "#E2E7F3",
      "--store-accent": "#0033FF",
      "--store-accent-ink": "#FFFFFF",
      "--store-hero-grad": "linear-gradient(180deg, #F2E6EE 0%, #FFFFFF 100%)",
    },
  },
  {
    id: "brutalist",
    name: "Brutalist Arsitektural",
    badge: "Grid 1px & Bevel",
    description:
      "Kisi arsitektural 1px tegas di atas kertas studio halus, lengkap dengan lencana terbevel dan aksen cobalt kontras.",
    headerLayout: "brutalist-grid",
    categoryGroup: "Brutalist",
    isDark: false,
    isBrutalist: true,
    swatches: ["#0A0E29", "#0033FF", "#F6F7FB"],
    vars: {
      "--store-bg": "#F6F7FB",
      "--store-surface": "#FCFDFF",
      "--store-surface-2": "#EEF0F8",
      "--store-ink": "#0A0E29",
      "--store-muted": "#3F4668",
      "--store-rule": "#0A0E29",
      "--store-accent": "#0033FF",
      "--store-accent-ink": "#FCFDFF",
      "--store-hero-grad": "linear-gradient(135deg, #F6F7FB 0%, #EAEEFA 100%)",
    },
  },
  {
    id: "brutalist-noir",
    name: "Brutalist Gelap Mono",
    badge: "Kontras Tinggi Gelap",
    description:
      "Panggung gelap modular dengan garis pemisah presisi, tombol hard-offset, dan keterbacaan super tajam.",
    headerLayout: "brutalist-grid",
    categoryGroup: "Brutalist",
    isDark: true,
    isBrutalist: true,
    swatches: ["#080B1A", "#F2E6EE", "#0033FF"],
    vars: {
      "--store-bg": "#080B1A",
      "--store-surface": "#10152B",
      "--store-surface-2": "#151C38",
      "--store-ink": "#F6F8FF",
      "--store-muted": "#B8C1E0",
      "--store-rule": "#2B3459",
      "--store-accent": "#F2E6EE",
      "--store-accent-ink": "#00033D",
      "--store-hero-grad": "linear-gradient(135deg, #080B1A 0%, #10152B 100%)",
    },
  },
  {
    id: "sky",
    name: "Sky Cerulean Segar",
    badge: "7 Gradasi Biru Langit",
    description:
      "Palet biru langit cerah menyegarkan untuk gerai minuman kekinian, jamu dingin, bakery, dan jajanan pasar.",
    headerLayout: "sky-cerulean",
    categoryGroup: "Terang",
    isDark: false,
    swatches: ["#0F5E83", "#4FB3DA", "#E1F2FA"],
    vars: {
      "--store-bg": "#E1F2FA",
      "--store-surface": "#F5FBFE",
      "--store-surface-2": "#CFEAF6",
      "--store-ink": "#04202E",
      "--store-muted": "#0A3C55",
      "--store-rule": "#98D5EE",
      "--store-accent": "#0F5E83",
      "--store-accent-ink": "#F5FBFE",
      "--store-hero-grad": "linear-gradient(135deg, #04202E 0%, #0A3C55 54%, #0F5E83 100%)",
    },
  },
  {
    id: "nusantara",
    name: "Nusantara Kopi & Kriya",
    badge: "Hangat & Autentik",
    description:
      "Perpaduan gading kertas dan terakota hangat yang membumi untuk sangrai kopi lokal, rempah, batik, dan kayu jati.",
    headerLayout: "split-warm",
    categoryGroup: "Terang",
    isDark: false,
    swatches: ["#2A1810", "#9A3412", "#F4EAE0"],
    vars: {
      "--store-bg": "#FCF8F3",
      "--store-surface": "#FFFFFF",
      "--store-surface-2": "#F4EAE0",
      "--store-ink": "#2A1810",
      "--store-muted": "#5C3D2E",
      "--store-rule": "#DECBB8",
      "--store-accent": "#9A3412",
      "--store-accent-ink": "#FFFBF7",
      "--store-hero-grad": "linear-gradient(135deg, #F6EDE2 0%, #EAD6C0 55%, #DFC3A6 100%)",
    },
  },
  {
    id: "brutalist-lime",
    name: "Brutalist Citron",
    badge: "Stone & Acid Citron",
    description:
      "Kertas batu hangat, garis grid obsidian 1.5px, dan sorotan Acid Citron tajam untuk brand kopi kekinian dan studio kreatif.",
    headerLayout: "brutalist-grid",
    categoryGroup: "Brutalist",
    isDark: false,
    isBrutalist: true,
    swatches: ["#0A0E29", "#D8FF3E", "#F4F3EE"],
    vars: {
      "--store-bg": "#F4F3EE",
      "--store-surface": "#FCFBF7",
      "--store-surface-2": "#ECF99E",
      "--store-ink": "#0A0E29",
      "--store-muted": "#393F5E",
      "--store-rule": "#0A0E29",
      "--store-accent": "#0A0E29",
      "--store-accent-ink": "#D8FF3E",
      "--store-hero-grad": "linear-gradient(135deg, #F4F3EE 0%, #EAE9E1 100%)",
    },
  },
  {
    id: "matcha-atelier",
    name: "Matcha Organik",
    badge: "Botanik & Herbal",
    description:
      "Nuansa sage botanik bersih yang tenang dan alami untuk jamu modern, teh seduh, kue sehat, dan kriya ramah lingkungan.",
    headerLayout: "centered-gallery",
    categoryGroup: "Terang",
    isDark: false,
    swatches: ["#162619", "#1B5E3C", "#F2F6EF"],
    vars: {
      "--store-bg": "#F2F6EF",
      "--store-surface": "#FAFDF8",
      "--store-surface-2": "#DCEAD6",
      "--store-ink": "#162619",
      "--store-muted": "#3B5744",
      "--store-rule": "#C4D9BE",
      "--store-accent": "#1B5E3C",
      "--store-accent-ink": "#F7FBF4",
      "--store-hero-grad": "linear-gradient(180deg, #E3EEDF 0%, #FAFDF8 100%)",
    },
  },
] as const;

const THEME_MAP: Record<StorefrontThemeId, StorefrontThemeSpec> = {
  cobalt: STOREFRONT_THEMES[0],
  midnight: STOREFRONT_THEMES[1],
  kuliner: STOREFRONT_THEMES[2],
  minimalis: STOREFRONT_THEMES[3],
  brutalist: STOREFRONT_THEMES[4],
  "brutalist-noir": STOREFRONT_THEMES[5],
  sky: STOREFRONT_THEMES[6],
  nusantara: STOREFRONT_THEMES[7],
  "brutalist-lime": STOREFRONT_THEMES[8],
  "matcha-atelier": STOREFRONT_THEMES[9],
};

export function isValidStorefrontTheme(value: unknown): value is StorefrontThemeId {
  return (
    value === "cobalt" ||
    value === "midnight" ||
    value === "kuliner" ||
    value === "minimalis" ||
    value === "brutalist" ||
    value === "brutalist-noir" ||
    value === "brutalist-lime" ||
    value === "sky" ||
    value === "nusantara" ||
    value === "matcha-atelier"
  );
}

export function inferDefaultThemeFromCategory(kategoriSlug?: string | null): StorefrontThemeId {
  const clean = (kategoriSlug || "").trim().toLowerCase();
  if (clean.includes("fashion") || clean.includes("busana") || clean.includes("wastra")) {
    return "midnight";
  }
  if (clean.includes("kriya") || clean.includes("kerajinan")) {
    return "minimalis";
  }
  if (clean.includes("kopi") || clean.includes("rempah") || clean.includes("kayu")) {
    return "nusantara";
  }
  return "cobalt";
}

export function resolveStorefrontTheme(
  temaEtalase?: string | null,
  kategoriSlug?: string | null
): StorefrontThemeSpec {
  if (isValidStorefrontTheme(temaEtalase)) {
    return THEME_MAP[temaEtalase];
  }
  return THEME_MAP[inferDefaultThemeFromCategory(kategoriSlug)];
}
