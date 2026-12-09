import type { MetadataRoute } from 'next';
import { getSiteUrl } from '@/lib/seo';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = getSiteUrl();

  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/editor', '/me', '/my-songs', '/profile', '/api'],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
