import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import type { Property } from "@/lib/properties";
import { useRealtimeProperties } from "@/hooks/use-realtime-properties";

/** Public listings always come from current approved, published database rows. */
export function usePublicProperties() {
  useRealtimeProperties();
  return useQuery({
    queryKey: ["properties", "public"],
    queryFn: async (): Promise<Property[]> => {
      const { data, error } = await supabase.from("properties")
        .select("id,code,title,type,status,badge,price,area,rooms,location,images,featured,published,sort_order,description,published_at")
        .eq("review_status", "approved").eq("published", true)
        .order("featured", { ascending: false })
        .order("sort_order", { ascending: true })
        .order("created_at", { ascending: false });
      if (error) throw error;
      return (data ?? []) as Property[];
    },
    // The transport can retry transient HTTP failures itself. Avoid stacking another
    // retry cycle here: the marketplace must show an actionable error promptly.
    // Manual retry, reconnect and the existing polling interval still reconcile.
    retry: false,
    staleTime: 0,
    refetchOnWindowFocus: true,
    // Reconcile even if a realtime connection silently disconnects.
    refetchInterval: 15000,
  });
}