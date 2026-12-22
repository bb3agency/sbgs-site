"use client";

import Link from "next/link";
import { Truck, RotateCcw, Ban } from "lucide-react";
import { useStoreConfig } from "@/components/providers/StoreConfigProvider";

const DELIVERY_POLICIES = [
  {
    icon: Truck,
    title: "Shipping & Deliveries",
    description:
      "Packages are dispatched within 1 working day after we receive your order. Delivery within 3-5 business days.",
    link: "/shipping",
    linkText: "Read more",
  },
  {
    icon: Ban,
    title: "Cancellations",
    description:
      "Hygienic, Delivery Chilling for all orders before dispatch. Free cancellation before pack and ship.",
    link: "/returns",
    linkText: "Read more",
  },
  {
    icon: RotateCcw,
    title: "Returns & Refunds",
    description:
      "In case of damages during transit, our quality assurance team will resolve your complaints swiftly.",
    link: "/returns",
    linkText: "Read more",
  },
];

/** Shown while delivery is switched off: nothing is dispatched or returned through the site. */
const DELIVERY_OFF_POLICIES = [
  {
    icon: RotateCcw,
    title: "Refunds",
    description:
      "If something is damaged or not what you ordered, contact us with a photo and our team will put it right.",
    link: "/returns",
    linkText: "Read more",
  },
];

export function PoliciesSection() {
  const { deliveryEnabled } = useStoreConfig();
  const policies = deliveryEnabled ? DELIVERY_POLICIES : DELIVERY_OFF_POLICIES;

  return (
    <section className="mx-auto max-w-[1280px] px-4 py-10 sm:px-6 lg:px-8">
      <h2 className="mb-8 text-center font-serif text-2xl font-bold text-foreground sm:text-3xl">
        Our Policies
      </h2>
      <div className={deliveryEnabled ? "grid gap-6 sm:grid-cols-3 sm:gap-8" : "grid gap-6"}>
        {policies.map(({ icon: Icon, title, description, link, linkText }) => (
          <div key={title} className="text-center">
            <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-[#f5ebe0]">
              <Icon className="size-5 text-[#6B1D2A]" />
            </div>
            <h3 className="mb-2 text-sm font-bold text-foreground sm:text-base underline underline-offset-2 decoration-[#6B1D2A]">
              {title}
            </h3>
            <p className="mb-3 text-xs leading-relaxed text-muted-foreground sm:text-sm">
              {description}
            </p>
            <Link
              href={link}
              className="text-xs font-bold text-[#6B1D2A] underline underline-offset-2 hover:text-[#8B2F3E]"
            >
              {linkText}
            </Link>
          </div>
        ))}
      </div>
    </section>
  );
}
