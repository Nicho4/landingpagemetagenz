import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "MetaGenz Bukit Carmel",
    short_name: "MetaGenz",
    description:
      "Komunitas youth GBT Bukit Carmel Surabaya. Ibadah pemuda setiap Sabtu pukul 18.30 WIB.",
    start_url: "/",
    display: "standalone",
    background_color: "#FDFBF7",
    theme_color: "#A84B2E",
    icons: [
      {
        src: "/favicon.ico",
        sizes: "any",
        type: "image/x-icon",
      },
    ],
  };
}
