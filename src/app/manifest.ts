import type { MetadataRoute } from "next";

// Makes the CRM installable on Android (Chrome / Samsung Internet:
// menu > "Add to Home screen" / "Install app"). Opens full screen
// with its own icon, no browser address bar.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "SolvIn CRM",
    short_name: "SolvIn CRM",
    description: "SolvIn WhatsApp CRM: inbox, contacts and pipeline.",
    id: "/inbox",
    start_url: "/inbox",
    scope: "/",
    display: "standalone",
    orientation: "portrait",
    background_color: "#020617",
    theme_color: "#020617",
    icons: [
      { src: "/pwa-icon/192", sizes: "192x192", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/512", sizes: "512x512", type: "image/png", purpose: "any" },
      { src: "/pwa-icon/maskable-512", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [
      { name: "Inbox", url: "/inbox" },
      { name: "Contacts", url: "/contacts" },
      { name: "Pipelines", url: "/pipelines" },
    ],
  };
}
