import { describe, expect, it } from 'vitest';
import { getBuildArtifacts } from '@/lib/artifacts';
import { PRINCIPLES } from '@/components/build/BuildPhilosophy';

describe('Portfolio cards', () => {
  const cards = getBuildArtifacts();

  it('gives every card a Problem line', () => {
    expect(cards.filter((a) => !a.problem?.trim()).map((a) => a.id)).toEqual([]);
  });

  it('shows Kevin without a repository and Loro with the loro-starter repository', () => {
    const kevin = cards.find((a) => a.id === 'project-kevin');
    expect(kevin?.links?.repo).toBeUndefined();
    expect(kevin?.badge).toBe('Peer-reviewed');
    expect(cards.find((a) => a.id === 'project-loro')?.links?.repo).toBe(
      'https://github.com/Bonorinoa/loro-starter',
    );
  });

  it('points every principle at cards that are on the page', () => {
    const ids = new Set(cards.map((a) => a.id));
    const targets = PRINCIPLES.flatMap((p) => p.see.map((s) => s.id));
    expect(targets).toHaveLength(6);
    expect(targets.filter((id) => !ids.has(id))).toEqual([]);
  });
});
