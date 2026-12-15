import { beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { DecisionForm } from './DecisionForm';
import type { PillarId } from '@/data/consulting';

const { invoke } = vi.hoisted(() => ({ invoke: vi.fn() }));
vi.mock('@/integrations/supabase/client', () => ({
  supabase: { functions: { invoke } },
}));

function fillForm() {
  fireEvent.change(document.getElementById('decision')!, { target: { value: '  Audit our result  ' } });
  fireEvent.change(screen.getByLabelText('Deadline'), { target: { value: '  15 January  ' } });
  fireEvent.change(document.getElementById('cost')!, { target: { value: '  Wrong rollout  ' } });
  fireEvent.change(screen.getByLabelText('Your email (so I can reply)'), { target: { value: 'visitor@example.com' } });
}

describe('Consulting inquiry flow', () => {
  beforeEach(() => {
    cleanup();
    vi.clearAllMocks();
    invoke.mockResolvedValue({ data: { ok: true }, error: null });
  });

  it.each<PillarId>(['measure', 'population', 'private-ai', 'other'])('saves the selected %s service before offering booking', async (topic) => {
    let finish!: (value: { data: { ok: true }; error: null }) => void;
    invoke.mockReturnValue(new Promise((resolve) => { finish = resolve; }));
    render(<DecisionForm topic={topic} />);
    expect(screen.queryByRole('link', { name: 'Schedule the call →' })).not.toBeInTheDocument();
    fillForm();
    fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
    // One request to the server route that stores the inquiry and emails the owner.
    expect(invoke).toHaveBeenCalledTimes(1);
    expect(invoke).toHaveBeenCalledWith('submit-inquiry', {
      body: {
        decision: 'Audit our result', deadline: '15 January', cost: 'Wrong rollout',
        email: 'visitor@example.com', topic,
      },
    });
    expect(screen.getByRole('button', { name: 'Sending…' })).toBeDisabled();
    expect(screen.queryByRole('link', { name: 'Schedule the call →' })).not.toBeInTheDocument();
    finish({ data: { ok: true }, error: null });
    await waitFor(() => expect(screen.getByText('Received.')).toBeInTheDocument());
    expect(screen.getByRole('link', { name: 'Schedule the call →' })).toHaveAttribute(
      'href', 'https://calendly.com/agbonorino-proton?email=visitor%40example.com',
    );
  });

  it('keeps the inquiry for retry and does not offer booking when saving fails', async () => {
    const consoleError = vi.spyOn(console, 'error').mockImplementation(() => {});
    try {
      invoke.mockResolvedValueOnce({ data: null, error: { message: 'Save failed' } });
      render(<DecisionForm topic="measure" />);
      fillForm();
      fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
      await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent("That didn't go through"));
      expect(screen.getByLabelText('What decision?')).toHaveValue('  Audit our result  ');
      expect(screen.queryByRole('link', { name: 'Schedule the call →' })).not.toBeInTheDocument();
      expect(screen.getByRole('link', { name: 'Email it instead →' }).getAttribute('href')).toContain('mailto:');
      fireEvent.click(screen.getByRole('button', { name: 'Send request' }));
      await waitFor(() => expect(screen.getByText('Received.')).toBeInTheDocument());
      expect(invoke).toHaveBeenCalledTimes(2);
    } finally {
      consoleError.mockRestore();
    }
  });
});