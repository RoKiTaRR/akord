import { describe, expect, it } from 'vitest';
import { serializeJsonLd, stripMarkdown } from './seo';

describe('SEO helpers', () => {
  it('removes common Markdown syntax from lyrics descriptions', () => {
    expect(stripMarkdown('# **Song**\n\n[Verse](https://example.test)')).toBe(
      'Song Verse'
    );
  });

  it('escapes less-than characters in JSON-LD to prevent script termination', () => {
    const serialized = serializeJsonLd({ lyrics: '</script><img src=x>' });
    expect(serialized).not.toContain('<');
    expect(serialized).toContain('\\u003c/script>');
  });
});
