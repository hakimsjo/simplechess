export type Theme = "system" | "light" | "dark";
export const themes: { value: Theme; label: string }[] = [
  { value: "system", label: "System" },
  { value: "light", label: "Ljust" },
  { value: "dark", label: "Mörkt" },
];
const key = "simplechess-theme";
const colors = { light: "#203d36", dark: "#14251f" };
const query = () => matchMedia("(prefers-color-scheme: dark)");
export function readTheme(): Theme {
  try {
    const v = localStorage.getItem(key);
    if (v === "light" || v === "dark") return v;
  } catch {
    /* Storage may be unavailable. */
  }
  return "system";
}
export function applyTheme(theme: Theme) {
  const scheme =
    theme === "system" ? (query().matches ? "dark" : "light") : theme;
  const root = document.documentElement;
  root.dataset.theme = theme;
  root.dataset.scheme = scheme;
  document
    .querySelector('meta[name="theme-color"]')
    ?.setAttribute("content", colors[scheme]);
}
export function setTheme(theme: Theme) {
  try {
    if (theme === "system") localStorage.removeItem(key);
    else localStorage.setItem(key, theme);
  } catch {
    /* Choice still applies for this visit. */
  }
  applyTheme(theme);
}
export function initTheme() {
  query().addEventListener("change", () => applyTheme(readTheme()));
  applyTheme(readTheme());
}
