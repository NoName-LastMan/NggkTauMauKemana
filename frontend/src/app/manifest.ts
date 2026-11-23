import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pasar Lokal Pintar",
    short_name: "Pasar Lokal",
    description:
      "Etalase digital UMKM lokal, bursa kreator terukur, dan keputusan usaha berbasis metode SAW.",
    start_url: "/",
    display: "standalone",
    background_color: "#F2F5F9",
    theme_color: "#205295",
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

