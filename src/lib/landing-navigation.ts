export const landingOnly = true;

export const landingRoutes = {
  "/about": "about",
  "/service": "services",
  "/portfolio-one": "work",
  "/portfolio": "work",
  "/journal": "blog",
  "/contact": "contact",
  "/404": "hero",
} as const;

export function landingHref(href: string, section?: string) {
  if (!landingOnly || !href.startsWith("/") || href.startsWith("//")) return href;
  const base = "/" + href.split("/")[1];
  const target = section ?? landingRoutes[base as keyof typeof landingRoutes] ?? "hero";
  return `#${target}`;
}
