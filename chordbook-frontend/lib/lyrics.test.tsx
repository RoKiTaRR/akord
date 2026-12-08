import React from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import ReactMarkdown from 'react-markdown';
import rehypeRaw from 'rehype-raw';
import rehypeSanitize from 'rehype-sanitize';
import { describe, expect, it } from 'vitest';
import { lyricsSanitizeSchema } from './lyrics';

describe('lyrics sanitization', () => {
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
});
