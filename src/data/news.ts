import type { NewsArticle } from '@/models/content';
import {
  addSlugsFromPaths,
  hasValidOptionalImage,
  isIsoDate,
  isNonEmptyString,
  isOptional,
  keepValidEntries,
  listFailedChecks,
  toEntries,
  type RawEntry,
} from '@/lib/contentFields';

const findInvalidFields = (article: RawEntry): string[] =>
  listFailedChecks({
    slug: isNonEmptyString(article.slug),
    title: isNonEmptyString(article.title),
    excerpt: isNonEmptyString(article.excerpt),
    publishedAt: isIsoDate(article.publishedAt),
    author: isNonEmptyString(article.author),
    category: isNonEmptyString(article.category),
    body:
      Array.isArray(article.body) &&
      article.body.length > 0 &&
      article.body.every(isNonEmptyString),
    'imageSrc/imageAlt': hasValidOptionalImage(article),
    isDemo: isOptional(article.isDemo, (value) => typeof value === 'boolean'),
  });

export const parseNews = (items: unknown): NewsArticle[] =>
  (
    keepValidEntries('la noticia', toEntries(items), findInvalidFields) as unknown as NewsArticle[]
  ).sort((left, right) => right.publishedAt.localeCompare(left.publishedAt));

export const parseNewsFiles = (files: Record<string, unknown>): NewsArticle[] =>
  parseNews(addSlugsFromPaths(files));

const newsFiles = import.meta.glob('@content/news/*.json', {
  eager: true,
  import: 'default',
});

export const news = parseNewsFiles(newsFiles);
