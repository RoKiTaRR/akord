import type { MetadataRoute } from 'next';
import { getSongs } from '@/lib/api';
import { getSiteUrl } from '@/lib/seo';

export const dynamic = 'force-dynamic';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const pageSize = 100;
  const firstPage = await getSongs({
    'pagination[page]': 1,
    'pagination[pageSize]': pageSize,
    'fields[0]': 'updatedAt',
  });
  const pageCount = firstPage.meta?.pagination?.pageCount ?? 1;
  const remainingPages = await Promise.all(
    Array.from({ length: Math.max(0, pageCount - 1) }, (_, index) =>
      getSongs({
        'pagination[page]': index + 2,
        'pagination[pageSize]': pageSize,
        'fields[0]': 'updatedAt',
      })
    )
  );
  const songs = [firstPage, ...remainingPages].flatMap((page) => page.data);
  const baseUrl = getSiteUrl();

  return [
    { url: baseUrl, changeFrequency: 'weekly', priority: 1 },
    { url: `${baseUrl}/songs`, changeFrequency: 'daily', priority: 0.9 },
    ...songs.map((song) => {
      const attributes = song.attributes ?? song;
      const lastModified = attributes.updatedAt ? new Date(attributes.updatedAt) : undefined;

      return {
        url: `${baseUrl}/songs/${song.id}`,
        lastModified:
          lastModified && !Number.isNaN(lastModified.getTime()) ? lastModified : undefined,
        changeFrequency: 'weekly' as const,
        priority: 0.7,
      };
    }),
  ];
}
