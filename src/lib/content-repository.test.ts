import { beforeEach, describe, expect, it, vi } from 'vitest';

const { queryMock } = vi.hoisted(() => ({ queryMock: vi.fn() }));

vi.mock('@/lib/postgres', () => ({
  getPostgresPool: () => ({ query: queryMock }),
}));

import { DatabaseContentRepository, resolveRepositoryLocale } from '@/lib/content-repository';

const slug = 'how-to-create-strong-passwords';
const row = {
  slug,
  category: 'security-basics',
  reading_minutes: 8,
  updated_at: '2026-11-07T00:00:00.000Z',
  author: 'GeneratePasswordTo Editorial Team',
  title: 'Як створити надійні паролі',
  excerpt: 'excerpt',
  seo_title: 'title',
  seo_description: 'description',
  keywords: ['passwords'],
  sections_json: [],
};

describe('Ukrainian alias normalization in guide repository', () => {
  beforeEach(() => {
    queryMock.mockReset();
  });

  it('returns locale uk when the uk request finds a legacy ua row', async () => {
    queryMock.mockImplementation(async (_sql: string, params: string[]) =>
      params[1] === 'ua' ? { rows: [row] } : { rows: [] },
    );

    const repo = new DatabaseContentRepository();
    const guide = await repo.getGuide(slug, 'uk');

    expect(guide).not.toBeNull();
    expect(guide!.locale).toBe('uk');
    expect(guide!.title).toBe(row.title);
    expect(queryMock.mock.calls.map((call) => call[1]?.[1])).toEqual(['uk', 'ua']);
  });

  it('keeps the ua compatibility alias when the ua request finds a uk row', async () => {
    queryMock.mockImplementation(async (_sql: string, params: string[]) =>
      params[1] === 'uk' ? { rows: [row] } : { rows: [] },
    );

    const repo = new DatabaseContentRepository();
    const guide = await repo.getGuide(slug, 'ua');

    expect(guide!.locale).toBe('ua');
  });

  it('still reports the English fallback locale for an untranslated request', async () => {
    queryMock.mockImplementation(async (_sql: string, params: string[]) =>
      params[1] === 'en' ? { rows: [row] } : { rows: [] },
    );

    const repo = new DatabaseContentRepository();
    const guide = await repo.getGuide(slug, 'xx');

    expect(guide!.locale).toBe('en');
  });

  it('normalizes listGuides the same way for a ua row requested as uk', async () => {
    queryMock.mockImplementation(async (_sql: string, params: string[]) =>
      params[0] === 'ua' ? { rows: [row] } : { rows: [] },
    );

    const repo = new DatabaseContentRepository();
    const guides = await repo.listGuides('uk');

    expect(guides).toHaveLength(1);
    expect(guides[0].locale).toBe('uk');
  });

  it('resolves alias directions consistently', () => {
    expect(resolveRepositoryLocale('uk', 'ua')).toBe('uk');
    expect(resolveRepositoryLocale('ua', 'uk')).toBe('ua');
    expect(resolveRepositoryLocale('uk', 'en')).toBe('en');
    expect(resolveRepositoryLocale('fr', 'fr')).toBe('fr');
  });
});
