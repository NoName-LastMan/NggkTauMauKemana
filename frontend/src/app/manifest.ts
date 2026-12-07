import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pasar Lokal Pintar",
    short_name: "Pasar Lokal",
    description:
      "Marketplace UMKM Semarang tanpa komisi, direktori kreator lokal, dan rekomendasi pintar metode SAW.",
    start_url: "/",
    display: "standalone",
    background_color: "#00033D",
    theme_color: "#0033FF",
    lang: "id",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
