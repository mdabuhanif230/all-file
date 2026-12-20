import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";

/** Public application shell: header + dynamic content + footer. */
export default function PublicLayout({ children }: { children: React.ReactNode }) {
  return (
    <div
      data-theme="pixelmart-marketing"
      className="flex min-h-screen flex-col bg-[var(--color-obsidian)] text-[var(--color-ink)]"
    >
      <Navbar />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  );
}
