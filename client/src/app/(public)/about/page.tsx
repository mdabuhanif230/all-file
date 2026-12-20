import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Compass, Eye, HeartHandshake, ShieldCheck, Users } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";

export const metadata: Metadata = {
  title: "About",
  description:
    "PixelMart is a multi-vendor digital product marketplace built on the MERN stack — learn how it works, who it's for, and what makes it different.",
};

const values = [
  {
    icon: <ShieldCheck size={20} />,
    title: "Trust first",
    text: "Every seller is vetted, every listing is moderated, and every review comes from a real verified purchase.",
  },
  {
    icon: <HeartHandshake size={20} />,
    title: "Creators keep the lion's share",
    text: "A flat 10% platform commission — 90% goes to the person who actually made the product.",
  },
  {
    icon: <Eye size={20} />,
    title: "Radical transparency",
    text: "Public commission rules, honest file details, visible sales counts and reviews that can't be faked.",
  },
  {
    icon: <Users size={20} />,
    title: "People over algorithms",
    text: "Recommendations start with human-created catalogues and are only ever *ranked* by machines.",
  },
];

const stats = [
  { value: "6", label: "MongoDB collections, fully indexed" },
  { value: "3", label: "Roles: admin, seller, buyer" },
  { value: "10%", label: "Flat commission per sale" },
  { value: "90%", label: "Paid out to creators" },
];

export default function AboutPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="glow-iris pointer-events-none absolute -right-24 top-0 h-96 w-96 rounded-full" aria-hidden />

      <div className="container-x relative py-14 md:py-20">
        {/* hero */}
        <Reveal className="max-w-3xl">
          <span className="eyebrow">About PixelMart</span>
          <h1 className="mt-4 font-display text-[clamp(2.1rem,5vw,3.4rem)] font-bold leading-[1.06] text-ink">
            A marketplace where <span className="text-grad">digital craft</span> gets paid fairly.
          </h1>
          <p className="mt-5 text-[15.5px] leading-relaxed text-mute">
            PixelMart was built as a complete full-stack product — Next.js on the front, an Express
            API on the back, MongoDB underneath, and Stripe moving the money. It exists to answer a
            simple question: what does a trustworthy digital-goods marketplace actually look like
            when you build every layer yourself?
          </p>
        </Reveal>

        {/* story */}
        <Reveal delay={0.08} className="mt-14 grid gap-8 lg:grid-cols-2">
          <div className="card-flat p-7">
            <span className="eyebrow">The story</span>
            <h2 className="mt-3 font-display text-2xl font-bold text-ink">
              Built like a real product, not a demo
            </h2>
            <div className="mt-4 space-y-4 text-[15px] leading-relaxed text-mute">
              <p>
                Most marketplace tutorials stop at CRUD. PixelMart goes the rest of the way:
                password-strength validation, JWT role middleware, blocked-account enforcement,
                webhook-verified payments, purchase-gated downloads and reviews, aggregation-based
                dashboards, and server-side search that never ships the whole catalogue to the
                browser.
              </p>
              <p>
                Sellers can&apos;t review their own products. Prices are frozen at checkout so a mid-order
                price change can never alter what a buyer pays. Private files live outside the public
                uploads directory and are only served after ownership is proven against the orders
                collection.
              </p>
              <p>
                The result is a system where every rule you can read in the UI is also enforced on
                the server — which is the only kind of marketplace worth trusting with a card number.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {stats.map((stat) => (
                <div key={stat.label} className="card-quiet flex flex-col justify-between p-5">
                  <span className="font-display text-3xl font-bold text-volt">{stat.value}</span>
                  <span className="mt-3 text-xs leading-relaxed text-mute">{stat.label}</span>
                </div>
              ))}
            </div>
            <div className="card-flat flex items-start gap-4 p-5">
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-iris/18 text-iris">
                <Compass size={20} />
              </span>
              <div>
                <h3 className="font-display text-[15px] font-semibold text-ink">Our compass</h3>
                <p className="mt-1.5 text-sm leading-relaxed text-mute">
                  If a feature doesn&apos;t make buying safer, selling simpler, or discovery better — it
                  doesn&apos;t ship.
                </p>
              </div>
            </div>
          </div>
        </Reveal>

        {/* values */}
        <Reveal delay={0.1} className="mt-16">
          <div className="section-head">
            <div>
              <span className="eyebrow">What we stand for</span>
              <h2 className="section-title">Four values, wired into the code</h2>
            </div>
          </div>
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {values.map((value) => (
              <div key={value.title} className="card-quiet h-full p-6">
                <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-volt/12 text-volt">
                  {value.icon}
                </span>
                <h3 className="mt-5 font-display text-base font-semibold text-ink">{value.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-mute">{value.text}</p>
              </div>
            ))}
          </div>
        </Reveal>

        {/* marketplace rules */}
        <Reveal delay={0.12} className="mt-16">
          <div className="card-flat grid gap-8 p-7 md:grid-cols-2 md:p-10">
            <div>
              <span className="eyebrow">How the marketplace runs</span>
              <h2 className="mt-3 font-display text-2xl font-bold text-ink">
                Clear rules, same for everyone
              </h2>
              <p className="mt-4 text-[15px] leading-relaxed text-mute">
                New accounts always start as buyers — there is no way to self-assign a higher role.
                Seller status is earned through an application an admin approves; admin status only
                ever comes from another admin. Blocked accounts lose access to every protected route
                immediately, including the dashboards they were using seconds earlier.
              </p>
              <Link href="/terms" className="btn btn-outline-dark btn-sm mt-6 gap-1.5">
                Read the full terms <ArrowRight size={14} />
              </Link>
            </div>
            <ol className="space-y-3">
              {[
                { t: "Register as a buyer", d: "Password rules enforced on both client and server." },
                { t: "Apply to sell", d: "Store name + description, reviewed by an admin." },
                { t: "Upload products", d: "Thumbnail, previews and the private file itself." },
                { t: "Get moderated", d: "Approve, reject or request changes with a note." },
                { t: "Earn 90%", d: "Payouts tracked per order line, charted monthly." },
              ].map((step, i) => (
                <li key={step.t} className="flex gap-4 rounded-xl border border-line bg-surface-2/50 p-4">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-volt/15 font-display text-xs font-bold text-volt">
                    {i + 1}
                  </span>
                  <div>
                    <p className="text-sm font-semibold text-ink">{step.t}</p>
                    <p className="mt-0.5 text-xs text-mute">{step.d}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </Reveal>

        {/* CTA */}
        <Reveal delay={0.14} className="mt-16">
          <div className="rounded-3xl border border-line bg-surface px-6 py-12 text-center md:px-12">
            <h2 className="font-display text-2xl font-bold text-ink md:text-3xl">
              See it working for yourself
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-mute">
              Browse the seeded catalogue, sign in as a demo seller or admin, and walk the whole
              flow — search, checkout, download, review.
            </p>
            <div className="mt-7 flex flex-wrap justify-center gap-3">
              <Link href="/explore" className="btn btn-volt btn-md gap-2 px-6">
                Explore products <ArrowRight size={16} />
              </Link>
              <Link href="/contact" className="btn btn-outline-dark btn-md px-6">
                Contact us
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </div>
  );
}
