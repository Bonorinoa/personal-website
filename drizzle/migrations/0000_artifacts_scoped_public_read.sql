DROP POLICY IF EXISTS "Artifacts are publicly readable" ON public.artifacts;
CREATE POLICY "Published artifacts are publicly readable" ON public.artifacts
  FOR SELECT TO anon, authenticated
  USING (mode_visibility IN ('both', 'academic', 'build'));