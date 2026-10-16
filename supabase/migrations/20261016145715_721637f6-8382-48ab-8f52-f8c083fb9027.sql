CREATE TABLE public.castings (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  title TEXT NOT NULL,
  client TEXT,
  location TEXT,
  country TEXT NOT NULL DEFAULT 'Ghana',
  casting_date DATE NOT NULL,
  end_date DATE,
  criteria TEXT,
  description TEXT,
  published BOOLEAN NOT NULL DEFAULT false,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);
GRANT SELECT ON public.castings TO anon;
GRANT SELECT ON public.castings TO authenticated;
GRANT ALL ON public.castings TO service_role;
ALTER TABLE public.castings ENABLE ROW LEVEL SECURITY;
CREATE POLICY "public read published castings" ON public.castings FOR SELECT TO anon, authenticated USING (published = true);
CREATE POLICY "admins manage castings" ON public.castings FOR ALL TO authenticated USING (public.has_role(auth.uid(), 'admin')) WITH CHECK (public.has_role(auth.uid(), 'admin'));
CREATE TRIGGER update_castings_updated_at BEFORE UPDATE ON public.castings FOR EACH ROW EXECUTE FUNCTION public.update_updated_at_column();