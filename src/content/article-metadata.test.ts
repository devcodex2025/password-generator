import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ARTICLE_CATALOG, SUPPORTED_CONTENT_LANGUAGES } from './articles';
import {
  descriptionBounds,
  descriptionQualityIssues,
  titleQualityIssues,
} from '../../scripts/lib/seo-live-audit-core.mjs';

function readExport(fileName: string) {
  const filePath = path.join(process.cwd(), 'docs', fileName);
  return JSON.parse(fs.readFileSync(filePath, 'utf8')) as Array<Record<string, unknown>>;
}

function syncFields(record: Record<string, unknown>) {
  return {
    slug: record.slug,
    locale: record.locale,
    title: record.title,
    excerpt: record.excerpt,
    seoTitle: record.seoTitle,
    seoDescription: record.seoDescription,
    keywords: record.keywords,
    sections: (record.sections as Array<Record<string, unknown>>).map((section) => ({
      heading: section.heading,
      paragraphs: section.paragraphs,
      bullets: section.bullets || [],
    })),
    updatedAt: record.updatedAt,
  };
}

function expectedRecords() {
  const records: Array<Record<string, unknown>> = [];
  for (const article of ARTICLE_CATALOG) {
    for (const locale of SUPPORTED_CONTENT_LANGUAGES) {
      const content = article.content[locale];
      if (!content) continue;
      records.push({
        slug: article.slug,
        locale,
        updatedAt: article.updatedAt,
        title: content.title,
        excerpt: content.excerpt,
        seoTitle: content.seoTitle,
        seoDescription: content.seoDescription,
        keywords: content.keywords,
        sections: content.sections.map((section) => ({
          heading: section.heading,
          paragraphs: section.paragraphs,
          bullets: section.bullets || [],
        })),
      });
    }
  }
  return records;
}

describe('guide metadata live-audit bounds', () => {
  it('keeps all 144 localized records within audit limits', () => {
    const records = expectedRecords();
    expect(records).toHaveLength(144);

    for (const record of records) {
      const label = `${record.slug} ${record.locale}`;
      const title = String(record.seoTitle);
      const description = String(record.seoDescription);
      const bounds = descriptionBounds(String(record.locale));

      expect(title.length, `${label} title`).toBeGreaterThanOrEqual(1);
      expect(title.length, `${label} title`).toBeLessThanOrEqual(60);
      expect(description.length, `${label} description`).toBeGreaterThanOrEqual(bounds.min);
      expect(description.length, `${label} description`).toBeLessThanOrEqual(bounds.max);
      expect(titleQualityIssues(title, String(record.locale)), `${label} title quality`).toEqual([]);
      expect(descriptionQualityIssues(description), `${label} description quality`).toEqual([]);
      expect(`${title} ${description}`, `${label} v4. 0`).not.toMatch(/v4\.\s+0/i);
    }
  });
});

describe('seed export synchrony', () => {
  it('matches ARTICLE_CATALOG field for field', () => {
    const expected = expectedRecords();

    for (const fileName of ['content-articles-export.json', 'content-agent-output.sample.json']) {
      const actual = readExport(fileName);
      expect(actual, `${fileName} record count`).toHaveLength(expected.length);
      expect(actual.map(syncFields), `${fileName} differs from ARTICLE_CATALOG`).toEqual(expected);
    }
  });

  it('keeps the legacy sample file identical to the canonical export', () => {
    expect(readExport('content-agent-output.sample.json')).toEqual(
      readExport('content-articles-export.json'),
    );
  });
});
