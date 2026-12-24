import { mainAddress } from "@/components/storefront/page-metadata";

export const metadata = { title: "Blog", alternates: mainAddress("/blog") };

export default function BlogPage() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-8 lg:px-8">
      <h1 className="mt-8 text-4xl font-heading font-bold text-brand-maroon">
        Blog
      </h1>
      <p className="mt-4 text-muted-foreground">
        Welcome to our blog. Check back soon for the latest news and updates!
      </p>
    </div>
  );
}
