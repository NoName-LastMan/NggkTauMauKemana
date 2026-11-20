import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Pasar Lokal Pintar",
    short_name: "Pasar Lokal",
    description:
      "Etalase digital UMKM lokal, bursa kreator terukur, dan keputusan usaha berbasis metode SAW.",
    start_url: "/",
    display: "standalone",
    background_color: "#FAF7F0",
    theme_color: "#1C6B43",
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

