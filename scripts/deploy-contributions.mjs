export function contributionPages(content, { shell, link, e }) {
  const asset = path => path.replace(/^\//, '');
  const page = slug => `contribution-${slug}.html`;
  const index = 'contributions.html';
  const redirect = to => `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><meta http-equiv="refresh" content="0;url=${to}"><title>Contributions</title></head><body><a href="${to}">Continue to the page</a></body></html>`;
  const figure = ({ src, alt, caption }) => `<figure><img src="${e(asset(src))}" alt="${e(alt)}">${caption ? `<figcaption>${e(caption)}</figcaption>` : ''}</figure>`;
  const block = b => {
    switch (b.type) {
      case 'heading': return `<h2 id="${e(b.id)}">${e(b.text)}</h2>`;
      case 'paragraph': return `<p>${e(b.text)}</p>`;
      case 'quote': return `<blockquote><p>${e(b.text)}</p></blockquote>`;
      case 'formula': return `<pre><code>${e(b.text)}</code></pre>`;
      case 'figure': return figure(b);
      case 'gallery': return b.images.map(figure).join('');
      case 'note': return `<aside>${b.title ? `<strong>${e(b.title)}</strong>` : ''}<p>${e(b.text)}</p></aside>`;
      case 'table': return `<figure><figcaption id="contribution-results-caption">${e(b.caption)}</figcaption><div class="table-scroll" tabindex="0" role="region" aria-labelledby="contribution-results-caption"><table><thead><tr>${b.headers.map(h => `<th scope="col">${e(h)}</th>`).join('')}</tr></thead><tbody>${b.rows.map(([label, ...cells]) => `<tr><th scope="row">${e(label)}</th>${cells.map(c => `<td>${e(c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div></figure>`;
      default: throw new Error(`Unknown contribution block: ${b.type}`);
    }
  };
  const outputs = {
    [index]: shell('Contributions', index, `<div class="catalog"><header class="reader-head archive-head"><p class="muted">${e(content.intro.eyebrow)}</p><h1>${e(content.intro.title)}</h1><p class="reader-deck">${e(content.intro.summary)}</p></header>${content.pieces.map(p => `<section class="detail"><h2>${link(p.title, page(p.slug))}</h2><p class="muted">${e(p.status)} · ${e(p.year)}</p><div class="detail-deck detail-prose"><p>${e(p.dek)}</p><p>${e(p.summary)}</p></div></section>`).join('')}<section class="detail"><h2>Currently working on</h2><dl class="detail-notes">${content.working.map(w => `<div><dt>${e(w.title)}<p class="muted">${e(w.status)}</p></dt><dd>${e(w.description)}${w.href ? `<div class="end-links">${link(w.linkLabel || 'Read the write-up', w.href)}</div>` : ''}</dd></div>`).join('')}</dl></section></div>`),
    'contributions/index.html': redirect('../contributions.html'),
  };
  for (const p of content.pieces) {
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(p.slug)) throw new Error(`Invalid contribution slug: ${p.slug}`);
    const links = p.links.map(({ label, href }) => link(label, asset(href))).join('');
    const containsCover = p.blocks.some(b => b.src === p.cover || b.images?.some(i => i.src === p.cover));
    const cover = p.cover && !containsCover ? figure({ src: p.cover, alt: `${p.title} benchmark chart` }) : '';
    outputs[page(p.slug)] = shell(p.title, index, `<article><header class="reader-head archive-head"><a class="back-link" href="${index}">All contributions</a><h1>${e(p.title)}</h1><p class="reader-deck">${e(p.dek)}</p><p class="reader-byline">${e(p.status)} · ${e(p.year)}</p></header><div class="prose reader-prose archive-prose"><div class="end-links">${links}</div>${p.blocks.map(block).join('')}${cover}</div></article>`);
    outputs[`contributions/${p.slug}/index.html`] = redirect(`../../${page(p.slug)}`);
  }
  return outputs;
}
