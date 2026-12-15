import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { renderHook, waitFor } from '@testing-library/react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { mockDbRows, mockDbRow } from '@/test/fixtures/inbox-items';

// Mock Supabase client: the hooks only talk to the admin-only `admin-inbox` function.
const mockInvoke = vi.fn();

vi.mock('@/integrations/supabase/client', () => ({
  supabase: {
    functions: { invoke: (...args: unknown[]) => mockInvoke(...args) },
  },
}));

// Import after mocking
import { useInboxItems, useApproveInboxItem, useRejectInboxItem, useUpdateInboxItem } from './useInboxItems';

// Create test wrapper with QueryClientProvider
function createWrapper() {
  const queryClient = new QueryClient({
    defaultOptions: {
      queries: { retry: false },
      mutations: { retry: false },
    },
  });
  return function Wrapper({ children }: { children: ReactNode }) {
    return <QueryClientProvider client={queryClient}>{children}</QueryClientProvider>;
  };
}

describe('useInboxItems', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  afterEach(() => {
    vi.resetAllMocks();
  });

  describe('fetching', () => {
    it('fetches all items through the admin function when no status filter provided', async () => {
      mockInvoke.mockResolvedValue({ data: { items: mockDbRows }, error: null });

      const { result } = renderHook(() => useInboxItems(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockInvoke).toHaveBeenCalledWith('admin-inbox', { body: { action: 'list' } });
      expect(result.current.data).toHaveLength(2);
    });

    it('filters by status when provided', async () => {
      mockInvoke.mockResolvedValue({ data: { items: [mockDbRow] }, error: null });

      const { result } = renderHook(() => useInboxItems('pending'), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(mockInvoke).toHaveBeenCalledWith('admin-inbox', { body: { action: 'list', status: 'pending' } });
      expect(result.current.data).toHaveLength(1);
    });

    it('transforms DB rows to InboxItem interface', async () => {
      mockInvoke.mockResolvedValue({ data: { items: [mockDbRow] }, error: null });

      const { result } = renderHook(() => useInboxItems(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));

      expect(result.current.data?.[0]).toMatchObject({
        id: mockDbRow.id,
        source: mockDbRow.source,
        status: mockDbRow.status,
        discoveredAt: mockDbRow.discovered_at, // camelCase transformation
        rawData: mockDbRow.raw_data,
        suggestedArtifact: mockDbRow.suggested_artifact,
      });
    });

    it('handles empty result gracefully', async () => {
      mockInvoke.mockResolvedValue({ data: { items: [] }, error: null });

      const { result } = renderHook(() => useInboxItems(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isSuccess).toBe(true));
      expect(result.current.data).toEqual([]);
    });

    it('reports a failed read as an error, not an empty inbox', async () => {
      mockInvoke.mockResolvedValue({ data: null, error: new Error('Not authorized') });

      const { result } = renderHook(() => useInboxItems(), { wrapper: createWrapper() });

      await waitFor(() => expect(result.current.isError).toBe(true));
      expect(result.current.error?.message).toBe('Not authorized');
      expect(result.current.data).toBeUndefined();
    });
  });

  describe('useApproveInboxItem', () => {
    it('sends the item and artifact data to the admin function', async () => {
      mockInvoke.mockResolvedValue({ data: { artifactId: 'new-artifact-id' }, error: null });

      const { result } = renderHook(() => useApproveInboxItem(), { wrapper: createWrapper() });

      const id = await result.current.mutateAsync({
        itemId: 'test-inbox-1',
        artifactData: { title: 'Test', type: 'paper' },
      });

      expect(id).toBe('new-artifact-id');
      expect(mockInvoke).toHaveBeenCalledWith('admin-inbox', {
        body: { action: 'approve', id: 'test-inbox-1', artifactData: { title: 'Test', type: 'paper' } },
      });
    });

    it('throws when the approval fails', async () => {
      mockInvoke.mockResolvedValue({ data: null, error: new Error('RPC failed') });

      const { result } = renderHook(() => useApproveInboxItem(), { wrapper: createWrapper() });

      await expect(
        result.current.mutateAsync({ itemId: 'test-inbox-1', artifactData: { title: 'Test' } })
      ).rejects.toThrow('RPC failed');
    });
  });

  describe('useRejectInboxItem', () => {
    it('asks the admin function to reject the item', async () => {
      mockInvoke.mockResolvedValue({ data: { ok: true }, error: null });

      const { result } = renderHook(() => useRejectInboxItem(), { wrapper: createWrapper() });

      await result.current.mutateAsync('test-inbox-1');

      expect(mockInvoke).toHaveBeenCalledWith('admin-inbox', {
        body: { action: 'reject', id: 'test-inbox-1' },
      });
    });
  });

  describe('useUpdateInboxItem', () => {
    it('updates suggested_artifact', async () => {
      mockInvoke.mockResolvedValue({ data: { ok: true }, error: null });

      const { result } = renderHook(() => useUpdateInboxItem(), { wrapper: createWrapper() });

      await result.current.mutateAsync({
        itemId: 'test-inbox-1',
        updates: { suggested_artifact: { title: 'Updated Title' } },
      });

      expect(mockInvoke).toHaveBeenCalledWith('admin-inbox', {
        body: { action: 'update', id: 'test-inbox-1', updates: { suggested_artifact: { title: 'Updated Title' } } },
      });
    });

    it('updates notes field', async () => {
      mockInvoke.mockResolvedValue({ data: { ok: true }, error: null });

      const { result } = renderHook(() => useUpdateInboxItem(), { wrapper: createWrapper() });

      await result.current.mutateAsync({ itemId: 'test-inbox-1', updates: { notes: 'Review notes here' } });

      expect(mockInvoke).toHaveBeenCalledWith('admin-inbox', {
        body: { action: 'update', id: 'test-inbox-1', updates: { notes: 'Review notes here' } },
      });
    });
  });
});
