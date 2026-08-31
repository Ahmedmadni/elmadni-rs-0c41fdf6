import { Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { Home, Building2, KeyRound, Heart, Phone } from "lucide-react";

const items = [
  { to: "/", icon: Home, label: "الرئيسية" },
  { to: "/properties", icon: Building2, label: "العقارات" },
  { to: "/request", icon: KeyRound, label: "طلب" },
  { to: "/favorites", icon: Heart, label: "المفضلة" },
  { to: "/contact", icon: Phone, label: "تواصل" },
] as const;

export function MobileBottomNav() {
  return (
    <nav
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 safe-pb rounded-t-3xl bg-card border-t-2 border-gold/30 luxe-shadow"
      aria-label="القائمة السفلية"
    >
      <ul className="flex items-stretch h-16 px-1.5">
        {items.map((it) => (
          <li key={it.to} className="flex-1 relative">
            <Link
              to={it.to}
              className="group relative flex flex-col items-center justify-center gap-1 h-full w-full rounded-xl text-muted-foreground transition-all duration-300 ease-out hover:text-gold hover:bg-gold/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold/60 focus-visible:ring-inset"
              activeProps={{ className: "text-primary-foreground bg-gradient-gold shadow-gold-glow" }}
              activeOptions={{ exact: it.to === "/" }}
            >
              <motion.span
                whileTap={{ scale: 0.88 }}
                transition={{ type: "spring", stiffness: 400, damping: 17 }}
                className="relative grid place-content-center"
              >
                <it.icon
                  size={22}
                  strokeWidth={2.25}
                  className="transition-transform duration-300 group-hover:scale-110 group-active:scale-95"
                />
              </motion.span>
              <span className="text-[11px] font-bold tracking-wide transition-transform duration-300 group-hover:scale-105">
                {it.label}
              </span>
              <span className="pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 bg-gradient-to-t from-gold/10 to-transparent" />
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
