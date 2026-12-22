"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Plus, Minus, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

interface Faq {
  q: string;
  a: string;
}

interface FaqSectionProps {
  isCodEnabled?: boolean;
  /** Live delivery switch; off, no answer may mention shipping or delivery. */
  deliveryEnabled?: boolean;
}

function buildFaqs(isCodEnabled: boolean, deliveryEnabled: boolean): Faq[] {
  return [
    {
      q: "How fresh are your sweets?",
      a: `Every sweet is prepared in small batches with pure ghee and the finest ingredients, made fresh daily. ${deliveryEnabled ? "We dispatch quickly so your order reaches you at its best — and recommend storage details are included with each product." : "Recommended storage details are included with each product."}`,
    },
    deliveryEnabled
      ? {
          q: "Do you offer Cash on Delivery?",
          a: isCodEnabled
            ? "Yes — COD is available when enabled for your delivery pincode. You'll see the option at checkout if your address qualifies. Prepaid orders (UPI, cards, wallets) are accepted everywhere we ship."
            : "Cash on Delivery is currently unavailable. Prepaid orders (UPI, cards, wallets) are accepted everywhere we ship.",
        }
      : {
          q: "How do I pay, and how do I get my order?",
          a: "You pay online with UPI, card or wallet, and your order is confirmed straight away. Delivery is arranged outside this website. If you have a question about your order, contact us.",
        },
  ];
}

export function FaqSection({ isCodEnabled = false, deliveryEnabled = true }: FaqSectionProps) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const faqs = useMemo(
    () => buildFaqs(isCodEnabled, deliveryEnabled),
    [isCodEnabled, deliveryEnabled],
  );

  return (
    <section className="bg-white">
      <div className="mx-auto w-full max-w-[1440px] px-4 py-16 sm:px-6 sm:py-20 lg:px-8 lg:py-24">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-16">
          {/* Sticky heading */}
          <div className="lg:col-span-5">
            <div className="lg:sticky lg:top-32">
              <span className="inline-flex w-fit items-center gap-2 rounded-full bg-brand-gold/20 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.18em] text-brand-maroon">
                <span
                  className="size-1.5 rounded-full bg-brand-gold"
                  aria-hidden
                />
                Questions, answered
              </span>
              <h2 className="mt-4 font-heading text-3xl font-bold leading-[1.1] tracking-tight text-brand-maroon sm:text-4xl lg:text-5xl">
                Everything you wanted to ask before you order.
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-muted-foreground">
                We&apos;ve answered the ones we get most. If yours isn&apos;t
                here, our team replies on WhatsApp within an hour.
              </p>

              <Link
                href="https://wa.me/919876543210"
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex h-12 items-center gap-2 rounded-full bg-brand-maroon px-6 text-sm font-bold text-white transition-all hover:-translate-y-0.5 hover:bg-brand-maroon-dark hover:shadow-lg"
              >
                <MessageCircle className="size-4" />
                Chat with us on WhatsApp
              </Link>
            </div>
          </div>

          {/* Accordion */}
          <div className="lg:col-span-7">
            <div className="flex flex-col gap-3">
              {faqs.map((faq, idx) => {
                const isOpen = openIndex === idx;
                return (
                  <div
                    key={faq.q}
                    className={cn(
                      "overflow-hidden rounded-2xl border bg-card transition-all duration-300",
                      isOpen
                        ? "border-brand-maroon/20 shadow-[0_12px_30px_-18px_rgba(35,64,61,0.25)]"
                        : "border-border",
                    )}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenIndex(isOpen ? null : idx)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left transition-colors hover:bg-brand-cream sm:px-6 sm:py-6"
                      aria-expanded={isOpen}
                    >
                      <span className="text-base font-bold text-brand-maroon sm:text-lg">
                        {faq.q}
                      </span>
                      <span
                        className={cn(
                          "flex size-9 shrink-0 items-center justify-center rounded-full transition-colors",
                          isOpen
                            ? "bg-brand-maroon text-white"
                            : "bg-brand-cream text-brand-maroon",
                        )}
                        aria-hidden
                      >
                        {isOpen ? (
                          <Minus className="size-4" />
                        ) : (
                          <Plus className="size-4" />
                        )}
                      </span>
                    </button>
                    <div
                      className={cn(
                        "grid transition-all duration-300 ease-out",
                        isOpen
                          ? "grid-rows-[1fr] opacity-100"
                          : "grid-rows-[0fr] opacity-0",
                      )}
                    >
                      <div className="overflow-hidden">
                        <p className="px-5 pb-6 text-sm leading-relaxed text-muted-foreground sm:px-6 sm:text-[15px]">
                          {faq.a}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
