import { readFileSync } from 'node:fs';
import assert from 'node:assert/strict';

const copy = JSON.parse(readFileSync(new URL('../content/copy/final-copy.json', import.meta.url), 'utf8'));
assert(copy.bio && copy.title && copy.standfirst && copy.sections.length === 5, 'AMKemma copy incomplete');
assert.equal(copy.title, "Reducing Qwen 3.8 27B's KV-Cache, but how?");
const escape = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const arrow = (outside = false) => `<svg class="arrow" aria-hidden="true" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.55" stroke-linecap="round" stroke-linejoin="round"><path d="${outside ? 'M4 12l8-8M5 4h7v7' : 'M2.75 8h10.1m-4-4 4 4-4 4'}"/></svg>`;
const mark = '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2"><path d="M2 20V4h8v16H2ZM14 4h8v16h-8z"/><path d="M14 7h8m-8 4h8m-8 4h8"/></svg>';
const paragraphs = s => s.trim().split(/\r?\n\s*\r?\n/).map(p => `<p>${escape(p.trim().replace(/\r?\n/g, ' '))}</p>`).join('');
const ids = ['why', 'training', 'placement', 'retrieval', 'cache'];
const blocks = copy.sections.map(({ heading, body }, i) => `<section id="${ids[i]}"><h2>${i === 4 ? 'Why D was shipped' : escape(heading)}</h2>${paragraphs(i === 4 ? body.replace(' I measured inference throughput against the parent for C, not for D.', '') : body)}</section>`);
export { copy, escape, arrow, mark, blocks, paragraphs };
