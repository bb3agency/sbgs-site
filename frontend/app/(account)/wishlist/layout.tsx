import type { ReactNode } from "react";

/** The page is a client component, which cannot set its own title. */
export const metadata = { title: "Wishlist" };

export default function WishlistLayout({ children }: { children: ReactNode }) {
  return children;
}
