import { description, me } from "@/lib/content";

export default function manifest() {
  return {
    name: `${me.name}, ${me.role}`,
    short_name: me.name,
    description,
    start_url: "/",
    display: "browser",
    background_color: "#fafafa",
    theme_color: "#fafafa",
    icons: [{ src: "/icon.png", sizes: "96x96", type: "image/png" }],
  };
}
