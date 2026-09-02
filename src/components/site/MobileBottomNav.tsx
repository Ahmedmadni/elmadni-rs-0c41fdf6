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
      className="lg:hidden fixed bottom-0 inset-x-0 z-40 safe-pb bg-card/95 backdrop-blur-xl border-t border-gold/25 shadow-[0_-12px_40px_-20px_rgba(0,0,0,0.9)]"
      aria-label="القائمة السفلية"
    >
      <div className="hairline-gold" />
      <ul className="flex items-stretch h-[62px] px-1">
        {items.map((it) => (
          <li key={it.to} className="flex-1">
            <Link
              to={it.to}
              className="group relative flex flex-col items-center justify-center gap-1 h-full w-full text-muted-foreground transition-colors duration-300 hover:text-gold focus-visible:outline-none"
              activeProps={{ className: "text-gold" }}
              activeOptions={{ exact: it.to === "/" }}
            >
              {({ isActive }: { isActive: boolean }) => (
                <>
                  {isActive && (
                    <motion.span
                      layoutId="bottom-nav-indicator"
                      transition={{ type: "spring", stiffness: 420, damping: 34 }}
                      className="pointer-events-none absolute inset-x-2 top-0 h-[2px] rounded-full bg-gradient-gold"
                      style={{ background: "var(--gradient-gold)" }}
                    />
                  )}
                  <motion.span
                    whileTap={{ scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 400, damping: 18 }}
                    className={`relative grid place-content-center h-8 w-11 rounded-xl transition-colors duration-300 ${
                      isActive ? "bg-gold/12" : "group-hover:bg-gold/8"
                    }`}
                  >
                    <it.icon size={20} strokeWidth={isActive ? 2.4 : 1.9} />
                  </motion.span>
                  <span
                    className={`text-[10px] tracking-wide transition-all duration-300 ${
                      isActive ? "font-semibold opacity-100" : "font-medium opacity-70"
                    }`}
                  >
                    {it.label}
                  </span>
                </>
              )}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
