import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "My lovely star✨",
    short_name: "My lovely star",
    description: "Зоряне небо",
    start_url: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#0B1026",
    theme_color: "#0B1026",
    lang: "uk",
    icons: [
      { src: "/icons/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/icons/512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
