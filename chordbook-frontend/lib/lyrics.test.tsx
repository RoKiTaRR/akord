import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { describe, expect, it } from 'vitest';
import { lyricsSanitizeSchema } from './lyrics';
import { decorateLyrics } from './transpose';

describe('lyrics sanitization', () => {
  it('keeps only the approved ChordPro placement classes', () => {
    const markdown = React.createElement(
      ReactMarkdown,
      {
        rehypePlugins: [rehypeRaw, [rehypeSanitize, lyricsSanitizeSchema]],
      },
      decorateLyrics('[Am]Hello')
    );
    const html = renderToStaticMarkup(markdown);

    expect(html).toContain('class="chord-placement"');
    expect(html).toContain('class="chord-token"');
    expect(html).toContain('class="chord-syllable"');
  });

  it('removes unsafe elements, attributes, and protocols but keeps chord tokens', () => {
    const payload =
      '<script>alert(1)</script><iframe src="javascript:alert(2)"></iframe>' +
      '<a href="javascript:alert(3)" onclick="alert(4)">link</a>' +
      '<span class="evil chord-token" onclick="alert(5)">C</span>';
    const markdown = React.createElement(
      ReactMarkdown,
      { rehypePlugins: [rehypeRaw, [rehypeSanitize, lyricsSanitizeSchema]] },
      payload
    );
    const html = renderToStaticMarkup(markdown);

    expect(html).not.toMatch(/<script|<iframe|onclick=|javascript:/i);
    expect(html).toContain('<span class="chord-token">C</span>');
    expect(html).not.toContain('class="evil');
  });

  it('renders section tags as headings instead of literal bracket labels', () => {
    const markdown = React.createElement(
      ReactMarkdown,
      {
        rehypePlugins: [rehypeRaw, [rehypeSanitize, lyricsSanitizeSchema]],
      },
      decorateLyrics('[Verse 1]\n[Am]Verse text\n[Приспів]', 'uk')
    );
    const html = renderToStaticMarkup(markdown);

    expect(html).toContain('<h1>Куплет 1</h1>');
    expect(html).toContain('<h1>Приспів</h1>');
    expect(html).not.toContain('[Verse 1]');
  });

  it('renders localized English section names in English mode', () => {
    const markdown = React.createElement(
      ReactMarkdown,
      {
        rehypePlugins: [rehypeRaw, [rehypeSanitize, lyricsSanitizeSchema]],
      },
      decorateLyrics('[Куплет 2]\n[Приспів]', 'en')
    );
    const html = renderToStaticMarkup(markdown);

    expect(html).toContain('<h1>Verse 2</h1>');
    expect(html).toContain('<h1>Chorus</h1>');
  });
});
