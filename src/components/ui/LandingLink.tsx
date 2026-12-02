import Link from "next/link";
import type { ComponentProps } from "react";
import { landingHref } from "@/lib/landing-navigation";

type Props = Omit<ComponentProps<"a">, "href"> & {
  href: string;
  section?: string;
};

export default function LandingLink({ href, section, ...props }: Props) {
  const destination = landingHref(href, section);
  if (destination.startsWith("#")) return <a {...props} href={destination} />;
  return <Link {...props} href={destination} />;
}
