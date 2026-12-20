import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/shared/Reveal";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How PixelMart collects, uses and protects your personal information.",
};

const sections = [
  {
    heading: "Information we collect",
    body: [
      "Account details: name, email address, password (stored only as a salted hash by Better Auth) and, optionally, a profile photo you provide or upload.",
      "Profile data you choose to add later — phone number, bio and store information if you apply to become a seller.",
      "Transaction records: orders, items purchased, amounts, payment status and download activity. Card numbers are never stored on our servers; payments are processed by Stripe.",
      "Technical data: standard server logs such as IP address, browser type and timestamps, used for security and rate limiting.",
    ],
  },
  {
    heading: "How we use it",
    body: [
      "To create and secure your account, verify purchases, and unlock file downloads you are entitled to.",
      "To operate the marketplace: seller moderation, order history, earnings calculations and support requests.",
      "To improve the product using aggregate, non-identifying statistics (for example, total products or popular categories).",
      "We do not sell your personal information, and we do not share it with third parties except where required to run core functionality (Stripe for payments, your chosen OAuth provider if you sign in with Google) or where legally compelled.",
    ],
  },
  {
    heading: "Cookies",
    body: [
      "PixelMart uses a session cookie issued by Better Auth to keep you signed in. This cookie is strictly necessary for the site to function.",
      "We do not run advertising or cross-site tracking cookies.",
    ],
  },
  {
    heading: "Data retention",
    body: [
      "Account and order data are kept while your account exists, because orders and downloads must remain verifiable.",
      "You may request deletion of your account at any time by contacting support. Some transaction records may be retained where accounting law requires it.",
    ],
  },
  {
    heading: "Your rights",
    body: [
      "You can view and edit your profile information from your dashboard at any time.",
      "You can request a copy of the data we hold about you, or ask for correction or deletion, by emailing support@pixelmart.dev.",
      "If your account is blocked by an administrator, the reason recorded is visible to you and you may contact us to contest it.",
    ],
  },
  {
    heading: "Security",
    body: [
      "Passwords are hashed with a modern adaptive algorithm (bcrypt via Better Auth) and are never recoverable in plain text.",
      "All API access is authenticated with signed tokens that expire after seven days; role checks are enforced server-side on every protected route.",
      "Private product files are stored outside the public uploads directory and served only after purchase ownership is verified.",
      "The API is rate-limited and hardened with security headers (Helmet).",
    ],
  },
  {
    heading: "Children",
    body: [
      "PixelMart is not directed at children under 13, and we do not knowingly collect information from them.",
    ],
  },
  {
    heading: "Changes to this policy",
    body: [
      "We may update this policy as the product evolves. Material changes will be announced on this page with an updated revision date.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <div className="container-x max-w-4xl py-14 md:py-20">
      <Reveal>
        <span className="eyebrow">Legal</span>
        <h1 className="mt-4 font-display text-[clamp(2rem,4.5vw,3rem)] font-bold text-ink">Privacy Policy</h1>
        <p className="mt-3 text-sm text-faint">Last updated: January 2026</p>
        <p className="mt-6 text-[15.5px] leading-relaxed text-mute">
          This policy explains what PixelMart does with your information. The short version: we
          collect only what the marketplace needs to work, we never sell it, and we protect it with
          hashed passwords, signed tokens and purchase-verified file delivery.
        </p>
      </Reveal>

      <div className="mt-10 space-y-8">
        {sections.map((section, i) => (
          <Reveal key={section.heading} delay={i * 0.03}>
            <section className="card-flat p-6 md:p-7">
              <h2 className="font-display text-lg font-bold text-ink">
                <span className="mr-2 text-volt">{String(i + 1).padStart(2, "0")}</span>
                {section.heading}
              </h2>
              <ul className="mt-4 space-y-3">
                {section.body.map((line) => (
                  <li key={line} className="flex gap-3 text-sm leading-relaxed text-mute">
                    <span className="mt-2 h-1 w-1 shrink-0 rounded-full bg-volt" />
                    {line}
                  </li>
                ))}
              </ul>
            </section>
          </Reveal>
        ))}
      </div>

      <Reveal className="mt-10">
        <div className="card-flat flex flex-wrap items-center justify-between gap-4 p-6">
          <p className="text-sm text-mute">Questions about your data? We answer within one business day.</p>
          <Link href="/contact" className="btn btn-volt btn-sm">Contact us</Link>
        </div>
      </Reveal>
    </div>
  );
}
