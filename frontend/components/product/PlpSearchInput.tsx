"use client";

import { Search } from "lucide-react";
import { useRouter, useSearchParams, usePathname } from "next/navigation";
import { useState, useEffect, useRef } from "react";
import { cn } from "@/lib/utils";

interface PlpSearchInputProps {
  placeholder?: string;
  basePath?: string;
}

export function PlpSearchInput({
  placeholder = "Search for sweets...",
  basePath = "/products",
}: PlpSearchInputProps) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const pathname = usePathname();

  const q = searchParams.get("q") ?? "";
  const [value, setValue] = useState(q);
  /** The search this box last put in the address, or last took from it. */
  const pushed = useRef(q);
  
  // To handle debounced search as user types
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = value.trim();
      if (next !== pushed.current) {
        const params = new URLSearchParams(searchParams.toString());
        if (next) {
          params.set("q", next);
        } else {
          params.delete("q");
        }
        params.delete("page"); // Reset page on new search
        pushed.current = next;
        router.replace(`${pathname}?${params.toString()}`);
      }
    }, 400); // 400ms debounce
    
    return () => clearTimeout(timer);
  }, [value, q, pathname, router, searchParams]);

  // Follow a search that came from elsewhere (Back, the "×" chip). Our own results arriving
  // must not replace what has been typed since.
  useEffect(() => {
    if (q === pushed.current) return;
    pushed.current = q;
    setValue(q);
  }, [q]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams(searchParams.toString());
    if (value.trim()) {
      params.set("q", value.trim());
    } else {
      params.delete("q");
    }
    params.delete("page");
    pushed.current = value.trim();
    router.push(`${pathname}?${params.toString()}`);
  };

  return (
    <form onSubmit={handleSubmit} className="relative flex flex-1 items-center">
      <Search className="absolute left-5 size-[18px] text-[#8a7a6a]" aria-hidden />
      <input
        type="search"
        name="q"
        value={value}
        onChange={(e) => setValue(e.target.value)}
        placeholder={placeholder}
        className={cn(
          "h-[48px] w-full rounded-[24px] border border-[#521b1b] bg-white pl-12 pr-6",
          "text-[14px] font-medium text-[#521b1b] placeholder:text-[#8a7a6a]",
          "focus:outline-none focus:ring-1 focus:ring-[#521b1b] shadow-sm transition-shadow"
        )}
      />
    </form>
  );
}
