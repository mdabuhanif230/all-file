"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { Mail, MapPin, Phone } from "lucide-react";
import { Logo } from "@/components/shared/Logo";

const quickLinks = [
  { href: "/", label: "Home" },
  { href: "/explore", label: "Explore Products" },
  { href: "/become-seller", label: "Become a Seller" },
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const categories = [
  { href: "/explore?category=templates", label: "Templates" },
  { href: "/explore?category=ui-kits", label: "UI Kits" },
  { href: "/explore?category=source-code", label: "Source Code" },
  { href: "/explore?category=graphics", label: "Graphics" },
  { href: "/explore?category=ebooks", label: "E-Books" },
];

function XLogo({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z" />
    </svg>
  );
}

function FacebookLogo({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22 12a10 10 0 10-11.56 9.88v-6.99H7.9V12h2.54V9.8c0-2.5 1.49-3.89 3.77-3.89 1.09 0 2.24.2 2.24.2v2.46h-1.26c-1.24 0-1.63.77-1.63 1.56V12h2.78l-.45 2.89h-2.33v6.99A10 10 0 0022 12z" />
    </svg>
  );
}

function YoutubeLogo({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
    </svg>
  );
}

function LinkedinLogo({ size = 15 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452z" />
    </svg>
  );
}

const socials = [
  { label: "Facebook", href: "https://facebook.com", icon: <FacebookLogo /> },
  { label: "X", href: "https://x.com", icon: <XLogo /> },
  { label: "YouTube", href: "https://youtube.com", icon: <YoutubeLogo /> },
  { label: "LinkedIn", href: "https://linkedin.com", icon: <LinkedinLogo /> },
];

export function Footer() {
  const [year, setYear] = useState("2026");
  // eslint-disable-next-line react-hooks/set-state-in-effect -- browser-only year sync (prerender-safe)
  useEffect(() => setYear(String(new Date().getFullYear())), []);

  return (
    <footer className="bg-[#0d1030] text-white/70">
      <div className="container-x grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-12 lg:gap-8">
        {/* brand */}
        <div className="lg:col-span-4">
          <Link href="/" className="flex items-center gap-2.5">
            <Logo size={38} />
            <span className="font-display text-xl font-bold tracking-[-0.04em] text-white">
              Pixel<span className="text-violet-400">Mart</span>
            </span>
          </Link>
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-white/50">
            Digital Product Marketplace. For creators &amp; innovators.
          </p>
          <div className="mt-5 flex items-center gap-2">
            {socials.map((social) => (
              <a
                key={social.label}
                href={social.href}
                target="_blank"
                rel="noreferrer noopener"
                aria-label={social.label}
                className="flex h-9 w-9 items-center justify-center rounded-full border border-white/15 text-white/60 transition-colors hover:border-violet-400 hover:text-violet-300"
              >
                {social.icon}
              </a>
            ))}
          </div>
        </div>

        {/* quick links */}
        <nav className="lg:col-span-2" aria-label="Quick links">
          <h3 className="font-display text-[13px] font-semibold text-white">Quick Links</h3>
          <ul className="mt-4 space-y-2.5">
            {quickLinks.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12.5px] transition-colors hover:text-violet-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* categories */}
        <nav className="lg:col-span-2" aria-label="Categories">
          <h3 className="font-display text-[13px] font-semibold text-white">Categories</h3>
          <ul className="mt-4 space-y-2.5">
            {categories.map((link) => (
              <li key={link.href}>
                <Link href={link.href} className="text-[12.5px] transition-colors hover:text-violet-300">
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        {/* contact */}
        <div className="lg:col-span-2">
          <h3 className="font-display text-[13px] font-semibold text-white">Contact Us</h3>
          <ul className="mt-4 space-y-3 text-[12.5px]">
            <li className="flex items-start gap-2.5">
              <Mail size={14} className="mt-0.5 shrink-0 text-violet-400" />
              <a href="mailto:hello@pixelmart.com" className="transition-colors hover:text-white">
                hello@pixelmart.com
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <Phone size={14} className="mt-0.5 shrink-0 text-violet-400" />
              <a href="tel:+8801234567890" className="transition-colors hover:text-white">
                +880 1234 567890
              </a>
            </li>
            <li className="flex items-start gap-2.5">
              <MapPin size={14} className="mt-0.5 shrink-0 text-violet-400" />
              <span>Dhaka, Bangladesh</span>
            </li>
          </ul>
        </div>

        {/* legal */}
        <nav className="lg:col-span-2" aria-label="Legal">
          <h3 className="font-display text-[13px] font-semibold text-white">Legal</h3>
          <ul className="mt-4 space-y-2.5">
            <li>
              <Link href="/privacy" className="text-[12.5px] transition-colors hover:text-violet-300">
                Privacy Policy
              </Link>
            </li>
            <li>
              <Link href="/terms" className="text-[12.5px] transition-colors hover:text-violet-300">
                Terms &amp; Conditions
              </Link>
            </li>
          </ul>
        </nav>
      </div>

      {/* bottom bar */}
      <div className="border-t border-white/10">
        <div className="container-x flex flex-col items-center justify-between gap-3 py-5 text-[11.5px] text-white/45 md:flex-row">
          <p>© {year} PixelMart. All rights reserved.</p>
          <p className="flex items-center gap-1.5">
            Made with <span className="text-rose-400">♥</span> in Bangladesh
          </p>
        </div>
      </div>
    </footer>
  );
}
