import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { Navbar } from "@/components/site/Navbar";
import { Footer } from "@/components/site/Footer";
import { PropertyCard } from "@/components/site/PropertyCard";
import { SectionHeading } from "./index";
import { Search, Loader2 } from "lucide-react";
import { usePublicProperties } from "@/hooks/use-public-properties";
import { filterMarketplaceProperties } from "@/lib/marketplace-search";

type PropertySearch = { q?: string };

export const Route = createFileRoute("/properties/")({
  validateSearch: (search: Record<string, unknown>): PropertySearch => ({
    q: typeof search.q === "string" || typeof search.q === "number" ? String(search.q) : undefined,
  }),
  head: () => ({
    meta: [
      { title: "العقارات | مدني العقارية" },
      { name: "description", content: "تصفّح أفخم العقارات في مصر — شقق، فلل، مكاتب، شاليهات وأراضٍ." },
      { property: "og:title", content: "العقارات | مدني العقارية" },
      { property: "og:description", content: "أفخم العقارات في أرقى مناطق مصر." },
      { property: "og:url", content: "https://madni-realstate.online/properties" },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: "العقارات | مدني العقارية" },
      { name: "twitter:description", content: "أفخم العقارات في أرقى مناطق مصر." },
    ],
    links: [{ rel: "canonical", href: "https://madni-realstate.online/properties" }],
  }),
  component: PropertiesPage,
});

const types = ["الكل", "شقة", "بيت", "أرض", "مكتب", "فيلا", "تاون هاوس", "شاليه", "محل"];
const statuses = ["الكل", "للبيع", "للإيجار"];

function PropertiesPage() {
  const [type, setType] = useState("الكل");
  const [status, setStatus] = useState("الكل");
  const { q = "" } = Route.useSearch();
  const navigate = Route.useNavigate();
  const { data: all, isPending, isError, isFetching, refetch } = usePublicProperties();

  const filtered = useMemo(
    () => filterMarketplaceProperties(all ?? [], { type, status, query: q }),
    [all, type, status, q],
  );

  return (
    <div className="relative min-h-screen">
      <Navbar />
      <div className="pt-36 pb-12 px-6">
        <SectionHeading level="h1" kicker="MARKETPLACE · عرض العقارات" title="استكشف أفخم العقارات" subtitle="فلترة ذكية للوصول السريع لما يناسبك." />

        <div className="mt-10 mx-auto max-w-5xl rounded-3xl glass-strong p-5 luxe-shadow">
          <div className="flex items-center gap-3 rounded-2xl glass px-4 py-3">
            <Search size={18} className="text-gold" />
            <input
              value={q}
              onChange={(e) => {
                const query = e.target.value;
                void navigate({ search: (previous) => ({ ...previous, q: query || undefined }), replace: true, resetScroll: false });
              }}
              aria-label="البحث في العقارات بالمنطقة أو النوع"
              placeholder="ابحث بالمنطقة أو نوع العقار..."
              className="w-full bg-transparent outline-none text-foreground placeholder:text-muted-foreground"
            />
          </div>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <Chips label="النوع" options={types} value={type} onChange={setType} />
            <Chips label="الحالة" options={statuses} value={status} onChange={setStatus} />
          </div>
        </div>
      </div>

      <div className="mx-auto max-w-7xl px-6 pb-20">
        {isError ? (
          <div role="alert" className="text-center py-24 text-muted-foreground">
            <p>تعذّر تحميل العقارات. حاول مرة أخرى.</p>
            <button
              type="button"
              onClick={() => void refetch()}
              disabled={isFetching}
              className="mt-4 rounded-full px-5 py-2 glass-strong text-foreground disabled:opacity-60"
            >
              {isFetching ? "جارٍ إعادة المحاولة..." : "إعادة المحاولة"}
            </button>
          </div>
        ) : isPending ? (
          <div role="status" className="flex items-center justify-center py-24 text-muted-foreground gap-2"><Loader2 className="animate-spin" size={18} /> جارٍ تحميل العقارات...</div>
        ) : filtered.length === 0 ? (
          <div role="status" className="text-center py-24 text-muted-foreground">
            {all?.length === 0 ? "لا توجد عقارات منشورة حاليًا." : "لا توجد نتائج مطابقة."}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filtered.map((p) => <PropertyCard key={p.id} p={p} />)}
          </div>
        )}
      </div>
      <Footer />
    </div>
  );
}

function Chips({ label, options, value, onChange }: { label: string; options: string[]; value: string; onChange: (v: string) => void }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            type="button"
            aria-pressed={value === o}
            onClick={() => onChange(o)}
            className={`px-4 py-1.5 rounded-full text-xs transition ${
              value === o
                ? "text-accent-foreground"
                : "glass text-foreground/80 hover:text-gold"
            }`}
            style={value === o ? { background: "var(--gradient-gold)" } : undefined}
          >
            {o}
          </button>
        ))}
      </div>
    </div>
  );
}