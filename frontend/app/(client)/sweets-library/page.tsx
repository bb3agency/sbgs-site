import { mainAddress } from "@/components/storefront/page-metadata";

export const metadata = { title: "Sweets Library", alternates: mainAddress("/sweets-library") };

export default function SweetsLibraryPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8">
      <h1 className="mt-8 text-4xl font-heading font-bold text-brand-maroon">
        Sweets Library
      </h1>
      <p className="mt-4 text-muted-foreground">
        Welcome to our Sweets Library. Check back soon for more content!
      </p>
    </div>
  );
}
