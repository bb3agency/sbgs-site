import type { ReactNode } from "react";
import { mainAddress } from "@/components/storefront/page-metadata";

/** The page is a client component, which cannot set its own title. */
export const metadata = { title: "Frequently Asked Questions", alternates: mainAddress("/faq") };

export default function FaqLayout({ children }: { children: ReactNode }) {
  return children;
}
