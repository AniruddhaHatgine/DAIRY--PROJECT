
CREATE TABLE public.milk_scans (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  scanned_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  scan_date DATE NOT NULL DEFAULT CURRENT_DATE
);

ALTER TABLE public.milk_scans ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view scans" ON public.milk_scans FOR SELECT USING (true);
CREATE POLICY "Anyone can insert scans" ON public.milk_scans FOR INSERT WITH CHECK (true);

CREATE INDEX idx_milk_scans_date ON public.milk_scans (scan_date);
