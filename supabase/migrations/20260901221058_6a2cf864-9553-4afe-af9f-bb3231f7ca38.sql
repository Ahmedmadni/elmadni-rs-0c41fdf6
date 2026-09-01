ALTER TABLE public.properties REPLICA IDENTITY FULL;
ALTER TABLE public.property_images REPLICA IDENTITY FULL;
ALTER PUBLICATION supabase_realtime ADD TABLE public.properties;
ALTER PUBLICATION supabase_realtime ADD TABLE public.property_images;