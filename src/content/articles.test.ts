import { describe, expect, it } from 'vitest';
import { ARTICLE_CATALOG, getArticleContentLocale, getLocalizedArticle } from './articles';
import { contentRepository, localeCandidates } from '@/lib/content-repository';

describe('Ukrainian locale (ua → uk)', () => {
  const article = ARTICLE_CATALOG[0];

  it('maps ua (and ua-* variants) to uk content', () => {
    expect(getArticleContentLocale(article, 'uk')).toBe('uk');
    expect(getArticleContentLocale(article, 'ua')).toBe('uk');
    expect(getArticleContentLocale(article, 'uk-UA')).toBe('uk');
    expect(getArticleContentLocale(article, 'ua-UA')).toBe('uk');
  });

  it('keeps unrelated locales untouched', () => {
    expect(getArticleContentLocale(article, 'en')).toBe('en');
    expect(getArticleContentLocale(article, 'es')).toBe('es');
  });

  it('localized article for ua returns Ukrainian content', () => {
    const uk = getLocalizedArticle(article, 'ua');
    expect(uk).toEqual(article.content.uk);
  });

  it('repository lists and loads guides for ua', async () => {
    const guides = await contentRepository.listGuides('ua');
    expect(guides.length).toBeGreaterThan(0);

    const guide = await contentRepository.getGuide(article.slug, 'ua');
    expect(guide).not.toBeNull();
    expect(guide!.title).toBe(article.content.uk?.title);
    expect(guide!.slug).toBe(article.slug);
  });

  it('repository still returns null for an untranslated locale', async () => {
    const guide = await contentRepository.getGuide(article.slug, 'xx');
    expect(guide).toBeNull();
  });

  it('localeCandidates keeps both ua and uk aliases in each direction', () => {
    expect(localeCandidates('ua')).toEqual(['ua', 'uk', 'en']);
    expect(localeCandidates('uk')).toEqual(['uk', 'ua', 'en']);
    expect(localeCandidates('uk-UA')).toEqual(['uk-ua', 'uk', 'ua', 'en']);
    expect(localeCandidates('ua-UA')).toEqual(['ua-ua', 'ua', 'uk', 'en']);
    expect(localeCandidates('en')).toEqual(['en']);
  });
});
