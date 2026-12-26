import assert from 'node:assert/strict';
import { blogPosts } from '../content/blogPosts.js';

// Fail closed on unexpected markup in mirrored blog HTML.
const tag = /<\/?(?:p|pre|code|strong|em|mark|h[2-5]|figure|figcaption|blockquote|ul|ol|li|table|thead|tbody|tr|th|td|sub|sup|i|div|a)>|<br\s*\/?>|<div class="eq-box">|<figure class="blog-v73-image">|<a href="https:\/\/[^"<>]+" target="_blank" rel="noopener">|<img alt="[^"<>]*" loading="lazy" src="\/(assets\/blog-images\/[a-z0-9-]+\.(?:png|jpe?g|webp))"\/>/g;

export const posts = blogPosts.map(({ originalTitle: title, date, slug, source, dek, html }) => {
  assert.match(slug, /^[a-z0-9]+(?:-[a-z0-9]+)*$/);
  assert.match(source, /^https:\/\/navigatingnoise\.substack\.com\/p\/[a-z0-9-]+$/);
  assert.doesNotMatch(html.replace(tag, ''), /</, `Unexpected article markup: ${slug}`);
  const body = html.replace(tag, (markup, image) => image ? markup.replace(`src="/${image}"`, `src="${image}"`) : markup);
  return { title, date, slug, dek: dek || '', url: `post-${slug}.html`, source, body };
});
