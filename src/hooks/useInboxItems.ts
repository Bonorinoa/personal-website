import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import type { InboxItem } from '@/data/types';

interface DbInboxItem {
  id: string;
  source: string;
  external_id: string;
  status: string;
  raw_data: unknown;
  suggested_artifact: unknown;
  notes: string | null;
  discovered_at: string;
  reviewed_at: string | null;
  created_at: string;
}

// Detect whether the Supabase backend is configured for this build.
const BACKEND_READY = Boolean(
  import.meta.env.VITE_SUPABASE_URL && import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY
);

function toInboxItem(row: DbInboxItem): InboxItem {
  return {
    id: row.id,
    source: row.source as InboxItem['source'],
    discoveredAt: row.discovered_at,
    status: row.status as InboxItem['status'],
    rawData: row.raw_data,
    suggestedArtifact: row.suggested_artifact as InboxItem['suggestedArtifact'],
    notes: row.notes || undefined,
  };
}

// The inbox table denies direct access; every read and write goes through the
// admin-only `admin-inbox` function, which checks the signed-in user first.
async function callInbox<T>(body: Record<string, unknown>): Promise<T> {
  const { data, error } = await supabase.functions.invoke('admin-inbox', { body });
  if (error) throw error;
  if (data?.error) throw new Error(typeof data.error === 'string' ? data.error : 'Inbox request failed');
  return data as T;
}

/** `enabled` lets the admin page hold the read until an admin is signed in. */
export function useInboxItems(status?: 'pending' | 'approved' | 'rejected', enabled = true) {
  return useQuery({
    queryKey: ['inbox-items', status],
    enabled: BACKEND_READY && enabled,
    queryFn: async () => {
      // A failed read throws so the admin's error and Retry state can tell it from an empty inbox.
      const { items } = await callInbox<{ items: DbInboxItem[] }>({ action: 'list', ...(status ? { status } : {}) });
      return items.map(toInboxItem);
    },
  });
}

export function useApproveInboxItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ itemId, artifactData }: { itemId: string; artifactData: Record<string, unknown> }) => {
      const { artifactId } = await callInbox<{ artifactId: string }>({ action: 'approve', id: itemId, artifactData });
      return artifactId;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['inbox-items'] });
      queryClient.invalidateQueries({ queryKey: ['artifacts'] });
    },
  });
}

export function useRejectInboxItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (itemId: string) => {
      await callInbox({ action: 'reject', id: itemId });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inbox-items'] }),
  });
}

export function useUpdateInboxItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      itemId,
      updates,
    }: {
      itemId: string;
      updates: { suggested_artifact?: Record<string, unknown>; notes?: string };
    }) => {
      await callInbox({ action: 'update', id: itemId, updates });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['inbox-items'] }),
  });
}
