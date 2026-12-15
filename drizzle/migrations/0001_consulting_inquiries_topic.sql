ALTER TABLE public.consulting_inquiries ADD COLUMN topic TEXT;

DROP POLICY "Anyone can submit an inquiry" ON public.consulting_inquiries;

CREATE POLICY "Anyone can submit an inquiry"
  ON public.consulting_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    length(decision) BETWEEN 1 AND 5000
    AND length(deadline) BETWEEN 1 AND 500
    AND length(cost) BETWEEN 1 AND 5000
    AND (email IS NULL OR length(email) <= 320)
    AND status = 'new'
    AND (topic IS NULL OR topic IN ('measure', 'population', 'private-ai', 'other'))
  );