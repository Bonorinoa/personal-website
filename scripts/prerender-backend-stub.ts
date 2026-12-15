// Stand-in for the backend client while pages are rendered to static HTML at build time.
// Effects and queries do not run during that render, so nothing here is ever called.
export const supabase = {} as never;
