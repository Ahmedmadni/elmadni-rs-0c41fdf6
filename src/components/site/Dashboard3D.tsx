import { Building2, TrendingUp, Users, MapPin } from "lucide-react";
import { motion } from "framer-motion";

const stats = [
  { icon: Building2, label: "عقار مميز", value: "1,240", trend: "+18%" },
  { icon: Users, label: "عميل سعيد", value: "850", trend: "+24%" },
  { icon: MapPin, label: "منطقة راقية", value: "15", trend: "موسّع" },
  { icon: TrendingUp, label: "صفقات الشهر", value: "76", trend: "+9%" },
];

function StatChip({ s }: { s: (typeof stats)[number] }) {
  return (
    <div className="flex items-center gap-3 shrink-0 rounded-2xl glass-strong px-5 py-3 hover:border-gold/60 transition-colors">
      <div
        className="h-10 w-10 grid place-content-center rounded-xl text-accent-foreground shrink-0"
        style={{ background: "var(--gradient-gold)" }}
      >
        <s.icon size={17} />
      </div>
      <div className="leading-tight">
        <div className="font-display text-xl text-gold-gradient">{s.value}</div>
        <div className="text-xs text-muted-foreground">{s.label}</div>
      </div>
      <div className="text-[10px] px-2 py-0.5 rounded-full glass text-gold self-start">{s.trend}</div>
    </div>
  );
}

export function Dashboard3D() {
  // Marquee needs the set duplicated for a seamless loop
  const loop = [...stats, ...stats, ...stats];

  return (
    <section className="relative py-10 px-0 overflow-hidden">
      <div className="mx-auto max-w-7xl px-6">
        <div className="text-center max-w-xl mx-auto mb-6">
          <div className="text-xs tracking-[0.4em] text-gold">LIVE DASHBOARD · لوحة الأداء</div>
          <h2 className="font-display text-3xl md:text-4xl mt-2 leading-tight">
            أرقامنا <span className="text-gold-gradient">تتحدث</span> عنا
          </h2>
        </div>
      </div>

      {/* Auto-scrolling strip */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        transition={{ duration: 0.6 }}
        dir="ltr"
        className="relative"
      >
        <div className="pointer-events-none absolute inset-y-0 left-0 w-16 z-10 bg-gradient-to-r from-background to-transparent" />
        <div className="pointer-events-none absolute inset-y-0 right-0 w-16 z-10 bg-gradient-to-l from-background to-transparent" />
        <div className="marquee-track flex w-max gap-4 py-1" dir="rtl">
          {loop.map((s, i) => (
            <StatChip key={`${s.label}-${i}`} s={s} />
          ))}
        </div>
      </motion.div>
    </section>
  );
}
