import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "OrbitAI — Real Estate Hinglish Voice AI",
    short_name: "OrbitAI",
    description:
      "A smarter first response to every property enquiry. Custom Hinglish AI calling agent for Meta & Google Ads real estate leads.",
    start_url: "/",
    display: "standalone",
    background_color: "#F7F6F2",
    theme_color: "#202310",
    icons: [
      {
        src: "/icon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
    ],
  };
}
