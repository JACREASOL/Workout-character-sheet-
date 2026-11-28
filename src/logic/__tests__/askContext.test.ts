import { chrisProfile } from '../../data/seed';
import { buildAskContext } from '../../lib/askContext';

describe('buildAskContext', () => {
  it('includes limits and recent workouts in plain text', () => {
    const ctx = buildAskContext(chrisProfile(), '2026-11-28');
    expect(ctx).toContain('Sore shoulder');
    expect(ctx).toContain('2026-11-23 (arms)');
    expect(ctx).toContain('EZ-bar curl: 70x10, 70x10, 70x10');
    expect(ctx).toContain('Push-ups: 16, 15, 13');
  });
});
