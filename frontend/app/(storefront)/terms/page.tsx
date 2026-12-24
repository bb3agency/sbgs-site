import Link from "next/link";
import { ChevronRight, FileText, ShoppingBag, CreditCard, AlertCircle, Scale, Mail, type LucideIcon } from "lucide-react";
import { mainAddress } from "@/components/storefront/page-metadata";
import { getPublicStoreConfig } from "@/lib/storefront-settings";

export const metadata = {
  title: "Terms & Conditions",
  alternates: mainAddress("/terms"),
  description:
    "Terms and conditions governing the use of the Sri Sai Baba Ghee Sweets storefront, placing orders, and purchasing our sweets and savories.",
};

interface PolicySection {
  icon: LucideIcon;
  title: string;
  content: string;
  /** Shown instead of `content` while delivery is switched off. */
  contentNoDelivery?: string;
  /** Shown instead of both when it is off and the owner delivers for their own charge. */
  contentOwnDelivery?: string;
}

const SECTIONS: PolicySection[] = [
  {
    icon: FileText,
    title: "1. Acceptance of Terms",
    content:
      "By accessing or using this website, creating an account, or placing an order, you agree to be bound by these Terms & Conditions and our Privacy Policy. If you do not agree, please do not use this service. These terms apply to all users of the site, including browsers, customers, and contributors.",
  },
  {
    icon: ShoppingBag,
    title: "2. Products & Availability",
    content:
      "All products listed are subject to availability. We reserve the right to limit quantities, discontinue products, or refuse orders at any time. Product images and descriptions are for illustrative purposes — natural variations in colour, texture, and shape are expected in freshly handmade sweets and do not constitute defects.",
  },
  {
    icon: CreditCard,
    title: "3. Pricing & Payment",
    content:
      "All prices are displayed inclusive of applicable GST and are denominated in Indian Rupees (₹). We reserve the right to change prices without prior notice. Payment is processed via Razorpay (prepaid) or collected on delivery (Cash on Delivery, where available). Completed payments are non-reversible except as outlined in our Return Policy.",
    contentNoDelivery:
      "All prices are displayed inclusive of applicable GST and are denominated in Indian Rupees (₹). We reserve the right to change prices without prior notice. Payment is made online through Razorpay when you place your order. No delivery charge is added at checkout. Completed payments are non-reversible except as outlined in our Refund Policy.",
    contentOwnDelivery:
      "All prices are displayed inclusive of applicable GST and are denominated in Indian Rupees (₹). We reserve the right to change prices without prior notice. Payment is made online through Razorpay when you place your order. A delivery charge is added to your order and shown at checkout before you pay. Completed payments are non-reversible except as outlined in our Refund Policy.",
  },
  {
    icon: AlertCircle,
    title: "4. Order Cancellation",
    content:
      "Orders may be cancelled before dispatch without charge. Once dispatched, cancellations cannot be accepted for freshly made food items. If we are unable to fulfil your order due to stock unavailability or delivery constraints, we will notify you and issue a full refund within 5–7 business days.",
    contentNoDelivery:
      "You can cancel a confirmed order from your account for a limited time after placing it, and we will refund it in full. After that, contact us and we will tell you whether it can still be cancelled. If we are unable to fulfil your order, we will notify you and issue a full refund. Refunds take 5–7 business days. Delivery is not arranged through this website; contact us about how you will receive your order. Orders placed while we offered delivery here keep the delivery terms they were placed under.",
    contentOwnDelivery:
      "You can cancel a confirmed order from your account for a limited time after placing it, and we will refund it in full, including the delivery charge. After that, contact us and we will tell you whether it can still be cancelled. If we are unable to fulfil your order, we will notify you and issue a full refund. Refunds take 5–7 business days. We deliver your order ourselves or through a carrier we choose, and it cannot be tracked on this website; contact us with any question about your delivery. Orders already placed keep the delivery terms they were placed under.",
  },
  {
    icon: Scale,
    title: "5. Limitation of Liability",
    content:
      "To the fullest extent permitted by law, Sri Sai Baba Ghee Sweets is not liable for any indirect, incidental, or consequential damages arising from the use of our products or website. Our total liability shall not exceed the amount paid for the order in question. We make no warranties beyond those required by applicable Indian consumer protection law.",
  },
  {
    icon: FileText,
    title: "6. Intellectual Property",
    content:
      "All content on this website — including text, images, logos, and product descriptions — is the intellectual property of Sri Sai Baba Ghee Sweets or its licensors. You may not copy, reproduce, or redistribute any content without prior written consent.",
  },
  {
    icon: Mail,
    title: "7. Governing Law",
    content:
      "These Terms & Conditions are governed by the laws of Andhra Pradesh, India. Any disputes shall be subject to the exclusive jurisdiction of the courts in Vijayawada, Andhra Pradesh. If you have a question or complaint, please contact us first at hello@srisaibabasweets.com — we resolve most issues informally.",
  },
];

export default async function TermsPage() {
  const { deliveryEnabled, selfDeliveryChargePaise } = await getPublicStoreConfig();
  const ownerDelivers = selfDeliveryChargePaise > 0;
  return (
    <div className="flex flex-col bg-brand-cream min-h-screen pb-16">
      {/* ── Page Header Banner ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-brand-gold/20 py-10 md:py-20">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center px-4 text-center lg:px-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-gold">
            Legal
          </p>
          <h1 className="mb-3 font-heading text-3xl font-bold text-brand-maroon sm:mb-4 sm:text-4xl md:text-5xl">
            Terms &amp; Conditions
          </h1>
          <nav
            className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground sm:gap-2 sm:text-sm"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="transition-colors hover:text-brand-gold">
              Home
            </Link>
            <ChevronRight className="size-3" />
            <span className="text-brand-gold">Terms &amp; Conditions</span>
          </nav>
          <p className="mt-3 text-xs font-medium text-brand-maroon/60">
            Last updated: {deliveryEnabled ? "June 2026" : "December 2026"}
          </p>
        </div>
        <div
          className="absolute -bottom-16 -right-16 size-64 rounded-full bg-brand-gold/20 opacity-40 blur-3xl"
          aria-hidden
        />
        <div
          className="absolute -left-16 top-0 size-48 rounded-full bg-card opacity-40 blur-3xl"
          aria-hidden
        />
      </section>

      {/* ── Content ─────────────────────────────────────────────────────── */}
      <section className="mx-auto w-full max-w-[1440px] px-4 pt-8 sm:pt-12 lg:px-8">
        <div className="rounded-[20px] bg-card p-6 shadow-sm sm:p-8 lg:p-12">
          <div className="grid gap-8">
            {SECTIONS.map(({ icon: Icon, title, content, contentNoDelivery, contentOwnDelivery }) => (
              <div key={title} className="flex gap-4 sm:gap-6">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-cream mt-0.5">
                  <Icon className="size-5 text-brand-gold" aria-hidden />
                </div>
                <div>
                  <h2 className="mb-2 font-heading text-lg font-bold text-brand-maroon">
                    {title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">
                    {deliveryEnabled
                      ? content
                      : ((ownerDelivers ? contentOwnDelivery : undefined) ?? contentNoDelivery ?? content)}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-[16px] border border-border bg-brand-cream p-5 sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">
              <strong className="text-brand-maroon">Questions about our terms?</strong>{" "}
              Email us at{" "}
              <a
                href="mailto:hello@srisaibabasweets.com"
                className="font-bold text-brand-gold hover:underline"
              >
                hello@srisaibabasweets.com
              </a>
              . Also see our{" "}
              <Link href="/privacy" className="font-bold text-brand-gold hover:underline">
                Privacy Policy
              </Link>{" "}
              and{" "}
              <Link href="/returns" className="font-bold text-brand-gold hover:underline">
                {deliveryEnabled ? "Return Policy" : "Refund Policy"}
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
