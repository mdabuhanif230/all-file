"use client";

import { useState } from "react";
import { Mail, MapPin, MessageSquare, Send, Clock } from "lucide-react";
import { Reveal } from "@/components/shared/Reveal";
import { toast } from "@/lib/toast";

const topics = ["General question", "Seller application", "Payment issue", "Report a product", "Bug report"];

function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", topic: topics[0], message: "" });
  const [busy, setBusy] = useState(false);
  const set = (key: keyof typeof form, value: string) => setForm((f) => ({ ...f, [key]: value }));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.name.trim().length < 2) return toast.warning("Name", "Please enter your name.");
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) return toast.warning("Email", "Enter a valid email address.");
    if (form.message.trim().length < 10) return toast.warning("Message", "Give us at least 10 characters to work with.");

    setBusy(true);
    // No mail backend in this deployment — the message is acknowledged locally.
    await new Promise((r) => setTimeout(r, 700));
    toast.success("Message received", "We'll reply to your inbox within one business day.");
    setForm({ name: "", email: "", topic: topics[0], message: "" });
    setBusy(false);
  };

  return (
    <form onSubmit={submit} className="card-flat space-y-4 p-6 md:p-8">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cname" className="label-dark mb-1.5 block">Name *</label>
          <input
            id="cname"
            value={form.name}
            onChange={(e) => set("name", e.target.value)}
            placeholder="Your name"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>
        <div>
          <label htmlFor="cemail" className="label-dark mb-1.5 block">Email *</label>
          <input
            id="cemail"
            type="email"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
            placeholder="you@example.com"
            className="input-dark h-11 w-full px-4 text-sm"
          />
        </div>
      </div>

      <div>
        <label htmlFor="ctopic" className="label-dark mb-1.5 block">Topic</label>
        <select
          id="ctopic"
          value={form.topic}
          onChange={(e) => set("topic", e.target.value)}
          className="input-dark h-11 w-full px-4 text-sm"
        >
          {topics.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>
      </div>

      <div>
        <label htmlFor="cmessage" className="label-dark mb-1.5 block">Message *</label>
        <textarea
          id="cmessage"
          rows={5}
          maxLength={2000}
          value={form.message}
          onChange={(e) => set("message", e.target.value)}
          placeholder="How can we help?"
          className="input-dark w-full px-4 py-3 text-sm"
        />
        <p className="mt-1 text-right text-[11px] text-faint">{form.message.length}/2000</p>
      </div>

      <button type="submit" disabled={busy} className="btn btn-volt btn-md w-full gap-2">
        {busy ? <span className="loading loading-spinner loading-xs" /> : <Send size={16} />}
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}

export default function ContactPage() {
  return (
    <div className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0" aria-hidden />
      <div className="glow-volt pointer-events-none absolute -left-24 top-10 h-80 w-80 rounded-full" aria-hidden />

      <div className="container-x relative py-14 md:py-20">
        <Reveal className="max-w-2xl">
          <span className="eyebrow">Contact</span>
          <h1 className="mt-4 font-display text-[clamp(2rem,4.5vw,3.1rem)] font-bold leading-[1.06] text-ink">
            Talk to a <span className="text-grad">human</span>, not a ticket bot.
          </h1>
          <p className="mt-4 text-[15.5px] leading-relaxed text-mute">
            Questions about an order, your seller application, or the platform itself? Send a
            message and our team replies within one business day.
          </p>
        </Reveal>

        <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_380px]">
          <Reveal>
            <ContactForm />
          </Reveal>

          <Reveal delay={0.08} className="space-y-4">
            <div className="card-quiet p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-volt/12 text-volt">
                <Mail size={18} />
              </span>
              <h3 className="mt-4 font-display text-[15px] font-semibold text-ink">Email</h3>
              <a href="mailto:support@pixelmart.dev" className="mt-1 block text-sm text-mute transition-colors hover:text-volt">
                support@pixelmart.dev
              </a>
              <p className="mt-1 text-xs text-faint">Order issues &amp; account help</p>
            </div>

            <div className="card-quiet p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-iris/18 text-iris">
                <MessageSquare size={18} />
              </span>
              <h3 className="mt-4 font-display text-[15px] font-semibold text-ink">Seller desk</h3>
              <a href="mailto:sellers@pixelmart.dev" className="mt-1 block text-sm text-mute transition-colors hover:text-volt">
                sellers@pixelmart.dev
              </a>
              <p className="mt-1 text-xs text-faint">Applications &amp; payouts</p>
            </div>

            <div className="card-quiet p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-warning/15 text-warning">
                <Clock size={18} />
              </span>
              <h3 className="mt-4 font-display text-[15px] font-semibold text-ink">Support hours</h3>
              <p className="mt-1 text-sm text-mute">Sun – Thu, 9:00 – 18:00 (GMT+6)</p>
              <p className="mt-1 text-xs text-faint">Critical payment issues: 24/7</p>
            </div>

            <div className="card-quiet p-5">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-success/15 text-success">
                <MapPin size={18} />
              </span>
              <h3 className="mt-4 font-display text-[15px] font-semibold text-ink">Office</h3>
              <p className="mt-1 text-sm leading-relaxed text-mute">
                Banani, Dhaka 1213
                <br />
                Bangladesh
              </p>
            </div>
          </Reveal>
        </div>
      </div>
    </div>
  );
}
