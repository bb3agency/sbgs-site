import Link from "next/link";
import { ChevronRight, Truck, MapPin, Clock, PackageCheck, AlertCircle, ShieldCheck } from "lucide-react";
import { mainAddress } from "@/components/storefront/page-metadata";
import { getPublicStoreConfig } from "@/lib/storefront-settings";

export async function generateMetadata() {
  const { deliveryEnabled } = await getPublicStoreConfig();
  return {
    title: "Shipping Policy",
    alternates: mainAddress("/shipping"),
    description: deliveryEnabled
      ? "Delivery areas, charges, timelines, and how we freshly pack and dispatch your pure-ghee sweets and savories."
      : "Delivery is arranged outside this website. How to ask about an order you placed here.",
  };
}

const SECTIONS = [
  {
    icon: MapPin,
    title: "1. Delivery Areas",
    content:
      "We deliver our freshly made pure-ghee sweets and savories to serviceable pincodes across India. Enter your delivery pincode at checkout — we will instantly confirm whether we can reach you. We are actively expanding to new areas.",
  },
  {
    icon: Truck,
    title: "2. Shipping Charges & Thresholds",
    content:
      "Our shipping fee and any free-delivery threshold are calculated at checkout based on your order total, weight, and the active configuration set by our operations team. You will always see the exact amount before placing your order — there are no hidden fees.",
  },
  {
    icon: Clock,
    title: "3. Delivery Schedule & Lead Time",
    content:
      "Orders are prepared in fresh small batches and dispatched promptly. Once your order ships, you will receive a real-time tracking AWB via email or WhatsApp. Standard delivery takes 2–4 business days depending on your location; nearby areas are usually faster.",
  },
  {
    icon: PackageCheck,
    title: "4. Order Processing",
    content:
      "Orders placed before 6 PM are typically processed and dispatched the next working morning. Orders placed on Sundays or public holidays are processed the next working day. You will receive an order confirmation email immediately after placing your order.",
  },
  {
    icon: ShieldCheck,
    title: "5. Fresh Packing & Handling",
    content:
      "Every sweet is made in hygienic small batches and sealed in food-safe, tamper-evident packaging to protect freshness in transit. We prioritise items by shelf life so your order arrives in the best possible condition, ready to enjoy or gift.",
  },
  {
    icon: AlertCircle,
    title: "6. Failed Deliveries",
    content:
      "If a delivery attempt is unsuccessful (no one available, locked premises), our courier will attempt re-delivery once. If an order cannot be delivered, we will contact you to arrange an alternative. Please report any delivery or packaging issue within 24 hours of the delivery attempt so we can help.",
  },
];

/** Shown while delivery is switched off: none of the promises above apply. */
const DELIVERY_OFF_SECTIONS = [
  {
    icon: AlertCircle,
    title: "Delivery is arranged outside this website",
    content:
      "You order and pay here, and your order is confirmed straight away. This website does not calculate delivery charges, check pincodes or track parcels. The address you enter is used for your invoice and so that we can contact you about the order.",
  },
];

/** Shown while delivery is switched off and the owner delivers for their own charge. */
const OWN_DELIVERY_SECTIONS = [
  {
    icon: AlertCircle,
    title: "We deliver your order directly",
    content:
      "A delivery charge is added to your order and shown at checkout before you pay. We deliver ourselves or through a carrier we choose, so there is no tracking on this website. We use the address and phone number you enter to deliver your order and for your invoice. Contact us with any question about your delivery.",
  },
];

export default async function ShippingPolicyPage() {
  const config = await getPublicStoreConfig();
  const { deliveryEnabled, selfDeliveryChargePaise } = config;
  // The shop's own number from Settings, as in the header and footer.
  const contactPhone = config.contactPhone?.trim() || "";
  const ownerDelivers = selfDeliveryChargePaise > 0;
  const sections = deliveryEnabled ? SECTIONS : ownerDelivers ? OWN_DELIVERY_SECTIONS : DELIVERY_OFF_SECTIONS;
  return (
    <div className="flex flex-col bg-brand-cream min-h-screen pb-16">
      {/* ── Page Header Banner ──────────────────────────────────────────── */}
      <section className="relative overflow-hidden bg-brand-gold/20 py-10 md:py-20">
        <div className="mx-auto flex w-full max-w-[1440px] flex-col items-center justify-center px-4 text-center lg:px-8">
          <p className="mb-2 text-xs font-bold uppercase tracking-widest text-brand-gold">
            Policies
          </p>
          <h1 className="mb-3 font-heading text-3xl font-bold text-brand-maroon sm:mb-4 sm:text-4xl md:text-5xl">
            Shipping Policy
          </h1>
          <nav
            className="flex items-center gap-1.5 text-xs font-bold text-muted-foreground sm:gap-2 sm:text-sm"
            aria-label="Breadcrumb"
          >
            <Link href="/" className="transition-colors hover:text-brand-gold">
              Home
            </Link>
            <ChevronRight className="size-3" />
            <span className="text-brand-gold">Shipping Policy</span>
          </nav>
          <p className="mt-3 text-xs font-medium text-brand-maroon/60">
            Last updated: June 2026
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
            {sections.map(({ icon: Icon, title, content }) => (
              <div key={title} className="flex gap-4 sm:gap-6">
                <div className="flex size-10 shrink-0 items-center justify-center rounded-full bg-brand-cream mt-0.5">
                  <Icon className="size-5 text-brand-gold" aria-hidden />
                </div>
                <div>
                  <h2 className="mb-2 font-heading text-lg font-bold text-brand-maroon">
                    {title}
                  </h2>
                  <p className="text-sm leading-relaxed text-muted-foreground">{content}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-10 rounded-[16px] border border-border bg-brand-cream p-5 sm:p-6">
            <p className="text-sm font-medium text-muted-foreground">
              <strong className="text-brand-maroon">Questions about your {deliveryEnabled || ownerDelivers ? "delivery" : "order"}?</strong>{" "}
              Contact us at{" "}
              <a
                href="mailto:hello@srisaibabasweets.com"
                className="font-bold text-brand-gold hover:underline"
              >
                hello@srisaibabasweets.com
              </a>
              {contactPhone ? (
                <>
                  {" "}
                  or call{" "}
                  <a
                    href={`tel:${contactPhone.replace(/[^\d+]/g, "")}`}
                    className="font-bold text-brand-gold hover:underline"
                  >
                    {contactPhone}
                  </a>
                </>
              ) : null}
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
