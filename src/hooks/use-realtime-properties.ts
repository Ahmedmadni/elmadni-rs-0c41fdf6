import { useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Subscribes to live changes on properties / property_images and invalidates
 * the cached queries so admin edits appear instantly for every visitor.
 */
export function useRealtimeProperties(queryKeys: string[] = ["properties", "property"]) {
  const qc = useQueryClient();

  useEffect(() => {
    const invalidate = () => {
      for (const key of queryKeys) {
        qc.invalidateQueries({ queryKey: [key] });
      }
    };

    const channel = supabase
      .channel("public:properties-live")
      .on("postgres_changes", { event: "*", schema: "public", table: "properties" }, invalidate)
      .on("postgres_changes", { event: "*", schema: "public", table: "property_images" }, invalidate)
      .subscribe();

    // Refresh when the tab regains focus / reconnects (fallback if realtime drops)
    const onFocus = () => invalidate();
    window.addEventListener("focus", onFocus);
    window.addEventListener("online", onFocus);

    return () => {
      supabase.removeChannel(channel);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("online", onFocus);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [qc, queryKeys.join(",")]);
}
