import type { Metadata } from "next";
import Link from "next/link";
import { Reveal } from "@/components/shared/Reveal";

export const metadata: Metadata = {
  title: "Terms & Conditions",
  description: "The rules that govern buying, selling and using PixelMart.",
};

const sections = [
  {
    heading: "Acceptance of terms",
    body: [
      "By creating an account on PixelMart or using any part of the marketplace, you agree to these terms. If you do not agree, do not use the service.",
    ],
  },
  {
    heading: "Accounts & roles",
    body: [
      "Every new account is created with the Buyer role. Seller status requires an application approved by an administrator; Admin status can only be granted by an existing administrator. You may not attempt to assign yourself a higher role.",
      "You are responsible for keeping your credentials secret and for all activity under your account.",
      "Administrators may block accounts that violate these terms. A blocked account immediately loses access to all protected features, including dashboards and downloads.",
    ],
  },
  {
    heading: "Buying digital products",
    body: [
      "Prices are displayed in USD and are frozen at the moment you start checkout — a seller changing a price mid-checkout will not affect what you are charged.",
      "Digital products are delivered instantly after successful payment and can be re-downloaded any time from your purchase history.",
      "Because digital files cannot be returned, all sales are final once the file is unlocked, except where a product is materially different from its description — contact support in that case.",
    ],
  },
  {
    heading: "Payments",
    body: [
      "Payments are processed by Stripe. PixelMart never sees or stores your full card details.",
      "An order is only confirmed after the payment is verified server-side (Stripe webhook plus API confirmation). Frontend redirects alone never mark an order as paid.",
      "Failed, cancelled or abandoned checkouts never create a confirmed order.",
    ],
  },
  {
    heading: "Selling on PixelMart",
    body: [
      "You retain ownership of what you upload and grant PixelMart the right to host, display and deliver it to buyers who purchase it.",
      "You must have the right to sell everything you list. Stolen, re-packaged or unlicensed material is grounds for immediate removal and account blocking.",
      "Every listing is reviewed before going live; an admin may reject a product with a written reason, and you may edit and resubmit.",
      "The platform commission is a flat 10% of each sale; you keep 90%. There are no listing fees.",
      "Payouts to sellers are tracked in the dashboard per order line (gross, commission, net). Actual bank transfers are handled off-platform for this deployment.",
    ],
  },
  {
    heading: "Reviews",
    body: [
      "Only verified purchasers can review a product, once per product, and sellers cannot review their own listings.",
      "Reviews must be honest and about the product. Administrators may remove reviews with a recorded reason if they are abusive or fraudulent.",
    ],
  },
  {
    heading: "Prohibited conduct",
    body: [
      "Uploading illegal, infringing or malicious content; attempting to bypass role checks or access other users' private files; scraping the catalogue at scale; manipulating ratings; or disrupting the service for others.",
    ],
  },
  {
    heading: "Availability & liability",
    body: [
      "The service is provided “as is”. We work hard to keep it available and secure, but cannot guarantee uninterrupted access.",
      "To the maximum extent permitted by law, PixelMart's liability is limited to the amount you paid for the products in question during the preceding twelve months.",
    ],
  },
  {
    heading: "Changes to these terms",
    body: [
      "We may update these terms as the product evolves. Continued use after an update constitutes acceptance of the revised terms.",
    ],
  },
];

export default function TermsPage() {
  return (
    <div className="container-x max-w-4xl py-14 md:py-20">
      <Reveal>
        <span className="eyebrow">Legal</span>
        <h1 className="mt-4 font-display text-[clamp(2rem,4.5vw,3rem)] font-bold text-ink">
          Terms &amp; Conditions
        </h1>
        <p className="mt-3 text-sm text-faint">Last updated: January 2026</p>
        <p className="mt-6 text-[15.5px] leading-relaxed text-mute">
          These terms govern your use of PixelMart — as a buyer, as a seller, and as a visitor.
          They are written to be readable: if a rule matters, it appears here in plain language.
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
          <p className="text-sm text-mute">Need clarification on a clause? Ask us directly.</p>
          <Link href="/contact" className="btn btn-volt btn-sm">Contact us</Link>
        </div>
      </Reveal>
    </div>
  );
}
